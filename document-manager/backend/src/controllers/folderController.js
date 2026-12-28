const fs = require('fs');
const {
    foldersPath,
    uploadsPath,
    ensureFoldersPath,
    folderExists,
    getFolderPath,
    isValidFolderName,
    readAssociations,
    writeAssociations,
    withFolderLock
} = require('../services/folderStorage');

const createFolder = async (req, res) => {
    const folderName = req.body.name;

    if (!isValidFolderName(folderName)) {
        return res.status(400).json({
            success: false,
            message: 'Numele folderului trebuie să aibă 1–50 de caractere și poate conține litere, cifre, spații, cratimă sau underscore.'
        });
    }

    try {
        await withFolderLock(async () => {
            await ensureFoldersPath();
            try {
                await fs.promises.mkdir(getFolderPath(folderName));
            } catch (error) {
                if (error.code === 'EEXIST') {
                    error.status = 409;
                    error.message = 'Există deja un folder cu acest nume.';
                }
                throw error;
            }
        });

        return res.status(201).json({
            success: true,
            message: 'Folder creat cu succes!',
            folder: { name: folderName, documentCount: 0 }
        });
    } catch (error) {
        console.error('Eroare la crearea folderului:', error);
        return res.status(error.status || 500).json({
            success: false,
            message: error.status ? error.message : 'Nu s-a putut crea folderul.'
        });
    }
};

const getFolders = async (req, res) => {
    try {
        await ensureFoldersPath();
        const [entries, associations] = await Promise.all([
            fs.promises.readdir(foldersPath, { withFileTypes: true }),
            readAssociations()
        ]);

        const folders = await Promise.all(
            entries
                .filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
                .map(async (entry) => {
                    const documentNames = Object.entries(associations)
                        .filter(([fileName, folderName]) => {
                            return folderName === entry.name &&
                                typeof fileName === 'string' &&
                                require('path').basename(fileName) === fileName;
                        })
                        .map(([fileName]) => fileName);

                    const existingDocuments = await Promise.all(documentNames.map(async (fileName) => {
                        try {
                            return (await fs.promises.stat(require('path').join(uploadsPath, fileName))).isFile();
                        } catch (error) {
                            if (error.code === 'ENOENT') return false;
                            throw error;
                        }
                    }));

                    return {
                        name: entry.name,
                        documentCount: existingDocuments.filter(Boolean).length
                    };
                })
        );

        folders.sort((a, b) => a.name.localeCompare(b.name, 'ro'));
        return res.status(200).json({ success: true, folders });
    } catch (error) {
        console.error('Eroare la listarea folderelor:', error);
        return res.status(500).json({
            success: false,
            message: 'Nu s-au putut lista folderele.'
        });
    }
};

const renameFolder = async (req, res) => {
    const currentName = req.params.folderName;
    const newName = req.body.name;

    if (!isValidFolderName(currentName) || !isValidFolderName(newName)) {
        return res.status(400).json({
            success: false,
            message: 'Numele folderului nu este valid.'
        });
    }

    try {
        await withFolderLock(async () => {
            const currentPath = getFolderPath(currentName);
            const newPath = getFolderPath(newName);

            if (!await folderExists(currentName)) {
                const error = new Error('Folderul nu a fost găsit.');
                error.status = 404;
                throw error;
            }
            if (await folderExists(newName)) {
                const error = new Error('Există deja un folder cu acest nume.');
                error.status = 409;
                throw error;
            }

            await fs.promises.rename(currentPath, newPath);
            try {
                const associations = await readAssociations();
                for (const [fileName, folderName] of Object.entries(associations)) {
                    if (folderName === currentName) associations[fileName] = newName;
                }
                await writeAssociations(associations);
            } catch (error) {
                await fs.promises.rename(newPath, currentPath).catch((restoreError) => {
                    console.error('Eroare la restaurarea numelui folderului:', restoreError);
                });
                throw error;
            }
        });

        return res.status(200).json({
            success: true,
            message: 'Folder redenumit cu succes!',
            folder: { name: newName }
        });
    } catch (error) {
        console.error('Eroare la redenumirea folderului:', error);
        return res.status(error.status || 500).json({
            success: false,
            message: error.status ? error.message : 'Nu s-a putut redenumi folderul.'
        });
    }
};

const deleteFolder = async (req, res) => {
    const folderName = req.params.folderName;

    if (!isValidFolderName(folderName)) {
        return res.status(400).json({ success: false, message: 'Numele folderului nu este valid.' });
    }

    try {
        await withFolderLock(async () => {
            if (!await folderExists(folderName)) {
                const error = new Error('Folderul nu a fost găsit.');
                error.status = 404;
                throw error;
            }

            const associations = await readAssociations();
            const associatedNames = Object.entries(associations)
                .filter(([fileName, associatedFolder]) => {
                    return associatedFolder === folderName &&
                        typeof fileName === 'string' &&
                        require('path').basename(fileName) === fileName;
                })
                .map(([fileName]) => fileName);

            let documentCount = 0;
            for (const fileName of associatedNames) {
                try {
                    if ((await fs.promises.stat(require('path').join(uploadsPath, fileName))).isFile()) {
                        documentCount += 1;
                    }
                } catch (error) {
                    if (error.code !== 'ENOENT') throw error;
                }
            }

            if (documentCount > 0) {
                const error = new Error(`Folderul conține ${documentCount} document(e) și nu poate fi șters.`);
                error.status = 409;
                throw error;
            }

            await fs.promises.rmdir(getFolderPath(folderName));
            for (const fileName of associatedNames) delete associations[fileName];
            await writeAssociations(associations);
        });

        return res.status(200).json({ success: true, message: 'Folder șters cu succes!' });
    } catch (error) {
        console.error('Eroare la ștergerea folderului:', error);
        return res.status(error.status || 500).json({
            success: false,
            message: error.status ? error.message : 'Nu s-a putut șterge folderul.'
        });
    }
};

module.exports = { createFolder, getFolders, renameFolder, deleteFolder };
