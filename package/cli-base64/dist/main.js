"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const os_1 = require("os");
const fs_extra_1 = __importDefault(require("fs-extra"));
const glob_1 = __importDefault(require("glob"));
const mime_types_1 = __importDefault(require("mime-types"));
function getMimetype(mimetype, resourcePath) {
    if (typeof mimetype === 'boolean') {
        if (mimetype) {
            const resolvedMimeType = mime_types_1.default.contentType(path_1.default.extname(resourcePath));
            if (!resolvedMimeType) {
                return '';
            }
            return resolvedMimeType.replace(/;\s+charset/i, ';charset');
        }
        return '';
    }
    if (typeof mimetype === 'string') {
        return mimetype;
    }
    const resolvedMimeType = mime_types_1.default.contentType(path_1.default.extname(resourcePath));
    if (!resolvedMimeType) {
        return '';
    }
    return resolvedMimeType.replace(/;\s+charset/i, ';charset');
}
function getEncoding(encoding) {
    if (typeof encoding === 'boolean') {
        return encoding ? 'base64' : '';
    }
    if (typeof encoding === 'string') {
        return encoding;
    }
    return 'base64';
}
function getEncodedData(mimetype, encoding, content) {
    // @ts-expect-error
    const str = content.toString(encoding || undefined);
    return `data:${mimetype}${encoding ? `;${encoding}` : ''},${str}`;
}
function toCamel(str) {
    return str.replace(/_([a-z])/g, function (match, char) {
        return char.toUpperCase();
    });
}
function main(options) {
    function transform(resourcePath) {
        let filename = path_1.default.basename(resourcePath, path_1.default.extname(resourcePath));
        const key = toCamel(filename);
        let content = fs_extra_1.default.readFileSync(resourcePath, {
            encoding: 'base64',
        });
        const mimetype = getMimetype(options.mimetype, resourcePath);
        const encoding = getEncoding(options.encoding);
        // if (typeof content === 'string') {
        //     content = Buffer.from(content);
        // }
        const encodedData = getEncodedData(mimetype, encoding, content);
        const esModule = typeof options.esModule !== 'undefined' ? options.esModule : true;
        if (esModule) {
            return `export const ${key} = '${encodedData}';`;
        }
        return `exports.${key} = '${encodedData}';`;
    }
    function writeExportFile(stringOrArray) {
        function ensureEOL(str) {
            if (str.charAt(str.length - 1) !== os_1.EOL) {
                return str + os_1.EOL;
            }
            return str;
        }
        let str = stringOrArray;
        if (Array.isArray(str)) {
            str = str.join(os_1.EOL);
        }
        str = ensureEOL(str);
        fs_extra_1.default.writeFileSync(path_1.default.resolve(options.folder, 'index.js'), str, {
            encoding: 'utf-8',
        });
    }
    const extnames = options.extnames;
    const filepaths = glob_1.default
        .sync(path_1.default.normalize(path_1.default.join(options.folder, '*.*')), {
        nodir: true,
        windowsPathsNoEscape: true,
    })
        .filter(function (filepath) {
        const extname = path_1.default.extname(filepath);
        return extnames.includes(extname);
    });
    const contents = [];
    for (let i = 0; i < filepaths.length; i++) {
        const content = transform(filepaths[i]);
        contents.push(content);
    }
    writeExportFile(contents);
}
exports.default = main;
