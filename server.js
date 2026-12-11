import express from 'express';
import { cp } from 'fs';

import storage from './storage.js';
import { convertImage } from './magick.js';

const app = express();
app.set('view engine', 'ejs');

app.get('/', (_, res) => {
    res.render('index', {hash: storage.getHash()});
});

app.post('/upload', (req, res) => {
    storage.upload(req, res, function (err) {
        if (err) {
            res.status(500);
            return res.end("Het ging mis :(");
        }
        // upload van het originele bestand is gelukt, nu nog proberen te converterne (verkleinen en zo)
        storage.touch();
        convertImage(storage.lastUploadedFilePath, req.body, (err) => {
            res.redirect("/?uploadage=gelukt")

            if (err) { // imagemagick is gefaald. 
                console.log(err);
            }

            // save in archive under the original filename
            if (req.orgFilename) {
                cp(storage.lastUploadedFilePath, storage.archiveDir + req.orgFilename, _ => { });
            }
        });
    });
});
app.get('/lastimage{/:no}', (req, res) => {
    const imagePath = storage.getImagePath(req.params.no);

    if (imagePath) {
        res.sendFile(imagePath);
    } else {
        res.status(404);
        res.end();
    }
});

app.listen(process.env.PORT || 4000);

