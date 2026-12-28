
const multer = require('multer');
const path = require('path');

// Configurarea locului unde se salvează fișierele
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + '-' + Math.round(Math.random() * 1E9);

        cb(null, uniqueName + path.extname(file.originalname).toLowerCase());
    }
});

// Tipurile de fișiere acceptate
const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

// Verificarea tipului fișierului
const fileFilter = (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Tipul de fișier nu este permis!'), false);
    }
};

// Configurarea Multer
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // Maximum 10 MB
    },
    fileFilter: fileFilter
});

module.exports = upload;
