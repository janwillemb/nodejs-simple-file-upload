import express from 'express';
import { cp } from 'fs';

import storage from './storage.js';
import { convertImage } from './magick.js';

const app = express();
app.set('view engine', 'ejs');

app.get('/', (_, res) => {
    res.render('index');
});

app.post('/upload', (req, res) => {
    storage.upload(req, res, function (err) {
        if (err) {
            return res.end("Het ging mis :(");
        }
        // upload van het originele bestand is gelukt, nu nog proberen te converterne (verkleinen en zo)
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
app.get('/lastimage', (_, res) => {
    res.sendFile(storage.lastUploadedFilePath);
});

app.listen(process.env.PORT || 4000);

