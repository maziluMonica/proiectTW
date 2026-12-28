const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');

const {
    uploadFile,
    downloadFile,
    deleteFile,
    replaceFile,
    exportFiles,
    getFiles
} = require('../controllers/fileController');
// Încărcarea documentelor
router.post('/upload', upload.single('file'), uploadFile);

// Descărcarea unui document
router.get('/download/:fileName', downloadFile);

// Ștergerea unui document
router.delete('/:fileName', deleteFile);

// Înlocuirea conținutului unui document existent
router.put('/:fileName', upload.single('file'), replaceFile);

// Exportul tuturor documentelor în arhivă ZIP
router.get('/export', exportFiles);
// Listarea documentelor
router.get('/', getFiles);
module.exports = router;
