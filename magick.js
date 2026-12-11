import { convert } from 'imagemagick';
import { resolve } from 'path';

const paletPng = resolve("./6color-palet.png");

export function convertImage(inputFile, config, callback) {
    const imargs = [inputFile];
    // sharpen
    if (config.sharpen) {
        imargs.push("-sharpen");
        imargs.push("0x3");
    }
    // resize to 600 height
    imargs.push("-resize");
    imargs.push("x600");
    // modulate saturation
    if (config.colorize) {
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
    imargs.push(inputFile);

    convert(imargs, (err) => {
        callback(err);
    });
}