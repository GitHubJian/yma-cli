"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.findExportedFile = exports.pascalCase = exports.camelCase = exports.isTSRepo = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
function isTSRepo(rootDir) {
    const filename = 'tsconfig.json';
    const tsconfigFilePath = path_1.default.relative(rootDir, filename);
    return fs_1.default.existsSync(tsconfigFilePath) && fs_1.default.statSync(tsconfigFilePath).isFile();
}
exports.isTSRepo = isTSRepo;
function _upperFirst(str) {
    return str.charAt(0).toUpperCase() + str.substring(1);
}
function camelCase(str) {
    const camelizeRE = /-(\w)/g;
    return str.replace(camelizeRE, function (_, c) {
        return c ? c.toUpperCase() : '';
    });
}
exports.camelCase = camelCase;
function pascalCase(str) {
    return _upperFirst(camelCase(str));
}
exports.pascalCase = pascalCase;
function findExportedFile(dir, options) {
    const ignore = options.ignore || ['_'];
    const extname = `.${options.filetype}`;
    const basename = path_1.default.basename(dir);
    const exclude = [basename, 'index'];
    const list = fs_1.default
        .readdirSync(dir, {
        withFileTypes: true,
    })
        .filter(function (v) {
        return ignore.every(function (k) {
            return !v.name.startsWith(k);
        });
    })
        .filter(function (v) {
        if (v.isDirectory()) {
            return true;
        }
        const currentExtname = path_1.default.extname(v.name);
        if (currentExtname == extname) {
            const basename = path_1.default.basename(v.name, extname);
            return !exclude.includes(basename);
        }
        return false;
    })
        .map(function (v) {
        return path_1.default.basename(v.name, extname);
    });
    return list;
}
exports.findExportedFile = findExportedFile;
