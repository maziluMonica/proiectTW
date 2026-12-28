
const fs = require('fs');
const path = require('path');
const { ZipArchive } = require('archiver');
const {
    setDocumentFolder,
    removeDocumentFolder,
    readAssociations
} = require('../services/folderStorage');

// Încărcarea documentelor
const uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Nu a fost încărcat niciun fișier.'
            });
        }

        const folderName = req.body.folder || '';
        try {
            await setDocumentFolder(req.file.filename, folderName);
        } catch (error) {
            await fs.promises.unlink(req.file.path).catch(() => {});
            throw error;
        }

        return res.status(201).json({
            success: true,
            message: 'Fișier încărcat cu succes!',
            file: {
                originalName: req.file.originalname,
                fileName: req.file.filename,
                mimeType: req.file.mimetype,
                size: req.file.size,
                folder: folderName || null
            }
        });

    } catch (error) {
        console.error('Eroare upload:', error);

        return res.status(error.status || 500).json({
            success: false,
            message: error.status ? error.message : 'Eroare la încărcarea fișierului.'
        });
    }
};

// Descărcarea documentelor
const downloadFile = (req, res) => {
    const fileName = req.params.fileName;

    if (!fileName || path.basename(fileName) !== fileName) {
        return res.status(400).json({
            success: false,
            message: 'Numele fișierului nu este valid.'
        });
    }

    const filePath = path.join(__dirname, '../uploads', fileName);

    if (!fs.existsSync(filePath)) {
        return res.status(404).json({
            success: false,
            message: 'Documentul nu a fost găsit.'
        });
    }

    res.download(filePath, fileName, (error) => {
        if (error && !res.headersSent) {
            return res.status(500).json({
                success: false,
                message: 'Eroare la descărcarea documentului.'
            });
        }
    });
};

// Ștergerea unui document
const deleteFile = async (req, res) => {
    try {
        const fileName = req.params.fileName;

        if (!fileName || path.basename(fileName) !== fileName) {
            return res.status(400).json({
                success: false,
                message: 'Numele fișierului nu este valid.'
            });
        }

        const filePath = path.join(__dirname, '../uploads', fileName);

        await fs.promises.access(filePath);
        await fs.promises.unlink(filePath);
        await removeDocumentFolder(fileName);

        return res.status(200).json({
            success: true,
            message: 'Document șters cu succes!'
        });

    } catch (error) {
        if (error.code === 'ENOENT') {
            return res.status(404).json({
                success: false,
                message: 'Documentul nu a fost găsit.'
            });
        }

        console.error('Eroare la ștergerea documentului:', error);

        return res.status(500).json({
            success: false,
            message: 'Nu s-a putut șterge documentul.'
        });
    }
};

// Înlocuirea conținutului unui document, păstrând numele intern existent
const replaceFile = async (req, res) => {
    let backupPath;
    let targetPath;
    let originalMoved = false;

    try {
        const fileName = req.params.fileName;

        if (!fileName || path.basename(fileName) !== fileName) {
            return res.status(400).json({
                success: false,
                message: 'Numele fișierului nu este valid.'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Nu a fost încărcat niciun fișier.'
            });
        }

        const uploadsPath = path.join(__dirname, '../uploads');
        targetPath = path.join(uploadsPath, fileName);

        const existingStats = await fs.promises.stat(targetPath);
        if (!existingStats.isFile()) {
            return res.status(404).json({
                success: false,
                message: 'Documentul nu a fost găsit.'
            });
        }

        const existingExtension = path.extname(fileName).toLowerCase();
        const newExtension = path.extname(req.file.originalname).toLowerCase();

        if (existingExtension !== newExtension) {
            return res.status(400).json({
                success: false,
                message: 'Extensia fișierului nou trebuie să fie aceeași cu extensia documentului existent.'
            });
        }

        backupPath = path.join(
            uploadsPath,
            `.replace-${Date.now()}-${Math.round(Math.random() * 1E9)}.bak`
        );

        // Folosim un backup pentru a putea restaura documentul dacă instalarea eșuează.
        await fs.promises.rename(targetPath, backupPath);
        originalMoved = true;
        await fs.promises.rename(req.file.path, targetPath);
        originalMoved = false;

        try {
            await fs.promises.unlink(backupPath);
        } catch (cleanupError) {
            console.error('Eroare la curățarea backupului:', cleanupError);
        }

        const stats = await fs.promises.stat(targetPath);
        return res.status(200).json({
            success: true,
            message: 'Document înlocuit cu succes!',
            file: {
                fileName,
                extension: existingExtension,
                size: stats.size,
                uploadedAt: stats.mtime
            }
        });
    } catch (error) {
        if (originalMoved && backupPath && targetPath) {
            try {
                await fs.promises.rename(backupPath, targetPath);
                originalMoved = false;
            } catch (restoreError) {
                console.error('Eroare la restaurarea documentului:', restoreError);
            }
        }

        if (error.code === 'ENOENT') {
            return res.status(404).json({
                success: false,
                message: 'Documentul nu a fost găsit.'
            });
        }

        console.error('Eroare la înlocuirea documentului:', error);
        return res.status(500).json({
            success: false,
            message: 'Nu s-a putut înlocui documentul.'
        });
    } finally {
        if (req.file) {
            try {
                await fs.promises.unlink(req.file.path);
            } catch (error) {
                if (error.code !== 'ENOENT') {
                    console.error('Eroare la curățarea fișierului temporar:', error);
                }
            }
        }
    }
};

// Exportul documentelor într-o arhivă ZIP
const exportFiles = async (req, res) => {
    try {
        const uploadsPath = path.join(__dirname, '../uploads');

        const entries = await fs.promises.readdir(
            uploadsPath,
            { withFileTypes: true }
        );
        // Selectăm doar fișierele, fără .gitkeep
        const files = entries.filter(
            entry => entry.isFile() && entry.name !== '.gitkeep'
        );

        if (files.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Nu există documente pentru export.'
            });
        }

        const archive = new ZipArchive({
            zlib: { level: 9 }
        });

        archive.on('warning', (error) => {
            console.warn('Avertisment arhivare:', error);
        });

        archive.on('error', (error) => {
            console.error('Eroare arhivare ZIP:', error);

            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    message: 'Eroare la crearea arhivei ZIP.'
                });
            } else {
                res.destroy(error);
            }
        });

        res.setHeader('Content-Type', 'application/zip');
        res.setHeader(
            'Content-Disposition',
            'attachment; filename="documente-export.zip"'
        );

        archive.pipe(res);

        // Adăugăm documentele în arhivă
        for (const file of files) {
            const filePath = path.join(uploadsPath, file.name);

            archive.file(filePath, {
                name: file.name
            });
        }

        archive.finalize();

    } catch (error) {
        console.error('Eroare export:', error);

        if (!res.headersSent) {
            return res.status(500).json({
                success: false,
                message: 'Exportul documentelor a eșuat.'
            });
        }

        res.destroy(error);
    }
};

// Listarea, căutarea și filtrarea documentelor
const getFiles = async (req, res) => {
    try {
        const uploadsPath = path.join(__dirname, '../uploads');

        // Preluăm termenul de căutare din URL
        const search = req.query.search
            ? req.query.search.toLowerCase().trim()
            : '';
        const type = req.query.type
            ? req.query.type.toLowerCase().trim()
            : '';

        const entries = await fs.promises.readdir(
            uploadsPath,
            { withFileTypes: true }
        );
        const associations = await readAssociations();

        // Selectăm doar documentele, fără .gitkeep
        const files = await Promise.all(
            entries
                .filter(entry => entry.isFile() && entry.name !== '.gitkeep')
                .map(async (entry) => {
                    const filePath = path.join(uploadsPath, entry.name);
                    const stats = await fs.promises.stat(filePath);

                    return {
                        fileName: entry.name,
                        extension: path.extname(entry.name).toLowerCase(),
                        size: stats.size,
                        uploadedAt: stats.birthtime,
                        folder: associations[entry.name] || null
                    };
                })
        );

        // Căutăm după numele documentului și filtrăm după extensie
        const filteredFiles = files.filter(file => {
            const matchesSearch = file.fileName.toLowerCase().includes(search);

            const matchesType = !type ||
                file.extension === `.${type.replace(/^\./, '')}`;

            return matchesSearch && matchesType;
        });

        return res.status(200).json({
            success: true,
            count: filteredFiles.length,
            files: filteredFiles
        });

    } catch (error) {
        console.error('Eroare la listarea documentelor:', error);

        return res.status(500).json({
            success: false,
            message: 'Nu s-au putut lista documentele.'
        });
    }
};

module.exports = {
    uploadFile,
    downloadFile,
    deleteFile,
    replaceFile,
    exportFiles,
    getFiles
};
