
const express = require('express');
const cors = require('cors');

const fileRoutes = require('./routes/fileRoutes');
const folderRoutes = require('./routes/folderRoutes');

const app = express();
app.get('/', (req, res) => {
    res.send('Document Manager API functioneaza!');
});

app.use(cors());
app.use(express.json());

// Rutele pentru documente
app.use('/api/files', fileRoutes);
app.use('/api/folders', folderRoutes);

// Gestionarea erorilor Multer
app.use((err, req, res, next) => {
    if (err instanceof require('multer').MulterError) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    if (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    next();
});

module.exports = app;
