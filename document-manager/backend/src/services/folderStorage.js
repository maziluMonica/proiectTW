const fs = require('fs');
const path = require('path');

const foldersPath = path.join(__dirname, '../folders');
const uploadsPath = path.join(__dirname, '../uploads');
const associationsPath = path.join(foldersPath, '.document-associations.json');

let pendingMutation = Promise.resolve();

const withFolderLock = (operation) => {
    const result = pendingMutation.then(operation, operation);
    pendingMutation = result.catch(() => {});
    return result;
};

const isValidFolderName = (name) => {
    if (typeof name !== 'string') return false;

    const trimmedName = name.trim();
    if (
        trimmedName.length === 0 ||
        trimmedName.length > 50 ||
        trimmedName !== name ||
        /[. ]$/.test(trimmedName) ||
        !/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(trimmedName)
    ) {
        return false;
    }

    return !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(trimmedName);
};

const getFolderPath = (folderName) => {
    if (!isValidFolderName(folderName)) {
        throw new Error('Numele folderului nu este valid.');
    }

    const resolvedPath = path.resolve(foldersPath, folderName);
    if (!resolvedPath.startsWith(`${path.resolve(foldersPath)}${path.sep}`)) {
        throw new Error('Calea folderului nu este validă.');
    }

    return resolvedPath;
};

const ensureFoldersPath = () => fs.promises.mkdir(foldersPath, { recursive: true });

const folderExists = async (folderName) => {
    const folderPath = getFolderPath(folderName);

    try {
        const stats = await fs.promises.stat(folderPath);
        return stats.isDirectory();
    } catch (error) {
        if (error.code === 'ENOENT') return false;
        throw error;
    }
};

const readAssociations = async () => {
    try {
        const contents = await fs.promises.readFile(associationsPath, 'utf8');
        const associations = JSON.parse(contents);
        if (!associations || Array.isArray(associations) || typeof associations !== 'object') {
            throw new Error('Fișierul de asociere a documentelor nu este valid.');
        }
        return associations;
    } catch (error) {
        if (error.code === 'ENOENT') return {};
        throw error;
    }
};

const writeAssociations = async (associations) => {
    await ensureFoldersPath();
    const temporaryPath = `${associationsPath}.${process.pid}.${Date.now()}.tmp`;
    await fs.promises.writeFile(temporaryPath, JSON.stringify(associations, null, 2));

    try {
        await fs.promises.rename(temporaryPath, associationsPath);
    } catch (error) {
        await fs.promises.unlink(temporaryPath).catch(() => {});
        throw error;
    }
};

const setDocumentFolder = async (fileName, folderName) => withFolderLock(async () => {
    const associations = await readAssociations();

    if (folderName) {
        if (!isValidFolderName(folderName)) {
            const error = new Error('Numele folderului nu este valid.');
            error.status = 400;
            throw error;
        }
        if (!await folderExists(folderName)) {
            const error = new Error('Folderul selectat nu există.');
            error.status = 404;
            throw error;
        }
        associations[fileName] = folderName;
    } else {
        delete associations[fileName];
    }

    await writeAssociations(associations);
});

const removeDocumentFolder = async (fileName) => withFolderLock(async () => {
    const associations = await readAssociations();
    if (Object.hasOwn(associations, fileName)) {
        delete associations[fileName];
        await writeAssociations(associations);
    }
});

module.exports = {
    foldersPath,
    uploadsPath,
    ensureFoldersPath,
    folderExists,
    getFolderPath,
    isValidFolderName,
    readAssociations,
    writeAssociations,
    setDocumentFolder,
    removeDocumentFolder,
    withFolderLock
};
