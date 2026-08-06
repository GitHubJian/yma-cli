"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
// @ts-ignore
const canvas_1 = require("canvas");
const path_to_regexp_1 = require("path-to-regexp");
function createStream(options) {
    const { width = 500, height = 300, backgroundColor = 'cccccc', color = '969696' } = options;
    const text = options.text || `${width} x ${height}`;
    const canvas = (0, canvas_1.createCanvas)(width, height);
    const ctx = canvas.getContext('2d');
    const fontSize = 40;
    ctx.font = `${fontSize}px Impact`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#' + backgroundColor;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#' + color;
    const { width: textWidth } = ctx.measureText(text);
    ctx.fillText(text, (width - textWidth) / 2, (height + fontSize) / 2);
    const stream = canvas.createPNGStream();
    return stream;
}
const re = (0, path_to_regexp_1.pathToRegexp)('/placeholder');
function imagePlaceholderMiddleware() {
    return function (ctx, next) {
        return __awaiter(this, void 0, void 0, function* () {
            const reqpath = ctx.path;
            if (re.exec(reqpath)) {
                const { width, height, backgroundColor, color, text } = ctx.query;
                const stream = createStream({
                    width: +width,
                    height: +height,
                    backgroundColor,
                    color,
                    text,
                });
                ctx.set('Content-Type', 'image/png');
                ctx.body = stream;
            }
            else {
                yield next();
            }
        });
    };
}
exports.default = imagePlaceholderMiddleware;
