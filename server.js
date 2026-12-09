var express = require('express');
var multer  = require('multer');
var fs  = require('fs');

var app = express();
app.set('view engine', 'ejs');

app.get('/', (req, res) => {
    res.render('index');
});

var storage = multer.diskStorage({
    destination: function (req, file, callback) {
        var dir = process.env.STORAGE_DIR;
        if (!fs.existsSync(dir)){
            fs.mkdirSync(dir);
        }
        callback(null, dir);
    },
    filename: function (req, file, callback) {
        let name = file.originalname;
        if (process.env.CONST_FILE_NAME) {
            name = process.env.CONST_FILE_NAME;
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
            return res.end("Something went wrong:(");
        }
        res.redirect("/?uploadage=gelukt")
    });
});
app.get('/lastimage', (req, res) => {
    res.sendFile(process.env.STORAGE_DIR + process.env.CONST_FILE_NAME);
});

app.listen(3000);
