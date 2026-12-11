import fs, { existsSync, mkdirSync } from 'fs';
import multer, { diskStorage } from 'multer';
import path from 'path';

const dir = process.env.STORAGE_DIR;
if (!existsSync(dir)) {
    mkdirSync(dir);
}
const old_dir = process.env.ARCHIVE_DIR;
if (!existsSync(old_dir)) {
    mkdirSync(old_dir);
}

const lastUploadedFile = process.env.CONST_FILE_NAME;

let hash;
touch(); 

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

function getImagePath(no) {
    if (!no) { // nothing or 0
        return dir + lastUploadedFile;
    }
    if (no > 5) {
        return null;
    }

    // get all files from the archive, sorted by time desc.
    // assumption: the dir contains files only.
    const dirEntries = fs.readdirSync(old_dir)
        .map(fileName => path.join(old_dir, fileName))
        .sort((a, b) => {
            const fileStatsA = fs.statSync(a);
            const fileStatsB = fs.statSync(b);

            return new Date(fileStatsA.birthtime).getTime() - new Date(fileStatsB.birthtime).getTime();
        })
        .reverse();

    return dirEntries[no];
}

function touch() {
    hash = Math.random();
}

export default {
    upload,
    getImagePath,
    imagesDir: dir,
    archiveDir: old_dir,
    lastUploadedFilePath: dir + lastUploadedFile,
    touch,
    getHash: () => hash
};