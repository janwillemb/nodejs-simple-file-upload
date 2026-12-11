const express = require('express');
const multer  = require('multer');
const im = require('imagemagick');
const fs  = require('fs');
const path = require('path');
const paletPng = path.resolve("./6color-palet.png");

const app = express();

app.set('view engine', 'ejs');

const dir = process.env.STORAGE_DIR;
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir);
}
const old_dir = process.env.ARCHIVE_DIR;
if (!fs.existsSync(old_dir)){
    fs.mkdirSync(old_dir);
}

app.get('/', (req, res) => {
    res.render('index');
});

let orgFilename;
const targetFilename = process.env.CONST_FILE_NAME;

var storage = multer.diskStorage({
    destination: function (req, file, callback) {
        callback(null, dir);
    },
    filename: function (req, file, callback) {
        orgFilename = file.originalname;
        let name = orgFilename;
        if (targetFilename) {
            name = targetFilename;
        }
        callback(null, name);
    }
});
var upload = multer({
    storage: storage,
    limits: { fileSize: 20000000} // 20MB
}).array('files', 12);
app.post('/upload', function (req, res, next) {
    upload(req, res, function (err) {
        if (err) {
            return res.end("Het ging mis :(");
        }
        res.redirect("/?uploadage=gelukt")

        const uploadedFile = dir + targetFilename;
        imargs = [uploadedFile]; //inputfile
        // sharpen
        if (req.body.sharpen) {
            imargs.push("-sharpen");
            imargs.push("0x3");
        }
        // resize to 600 height
        imargs.push("-resize");
        imargs.push("x600");
        // modulate saturation
        if (req.body.colorize) {
            imargs.push("-modulate");
            imargs.push("100,130");
        }
        // dithering
        imargs.push("-define");
        imargs.push("dither:diffusion-amount=80%");
        imargs.push("-dither")
        imargs.push("FloydSteinberg");
        imargs.push("-remap");
        imargs.push(paletPng);

        // outputfile
        imargs.push(uploadedFile);

        console.log(imargs);

        im.convert(imargs, (err) => {
            if (err) {
                console.log(err);
            } else  {
                // save in archive under the original filename
                if (orgFilename) {
                    fs.cp(uploadedFile, old_dir + orgFilename, _ => {});
                }
            }
        });
    });
});
app.get('/lastimage', (req, res) => {
    res.sendFile(dir + process.env.CONST_FILE_NAME);
});

app.listen(process.env.PORT || 4000);
