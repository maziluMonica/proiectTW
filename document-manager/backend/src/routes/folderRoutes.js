const express = require('express');
const router = express.Router();

const {
    createFolder,
    getFolders,
    renameFolder,
    deleteFolder
} = require('../controllers/folderController');

router.post('/', createFolder);
router.get('/', getFolders);
router.put('/:folderName', renameFolder);
router.delete('/:folderName', deleteFolder);

module.exports = router;
