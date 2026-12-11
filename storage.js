import { existsSync, mkdirSync } from 'fs';
import multer, { diskStorage } from 'multer';

const dir = process.env.STORAGE_DIR;
if (!existsSync(dir)) {
    mkdirSync(dir);
}
const old_dir = process.env.ARCHIVE_DIR;
if (!existsSync(old_dir)) {
    mkdirSync(old_dir);
}

const lastUploadedFile = process.env.CONST_FILE_NAME;

const storage = diskStorage({
    destination: function (_, __, callback) {
        callback(null, dir);
    },
    filename: function (req, file, callback) {
        req.orgFilename = file.originalname;
        callback(null, lastUploadedFile);
    }
});
var upload = multer({
    storage: storage,
    limits: { fileSize: 20000000 } // 20MB
}).array('files', 12);

export default {
    upload,
    imagesDir: dir,
    archiveDir: old_dir,
    lastUploadedFilePath: dir + lastUploadedFile
};