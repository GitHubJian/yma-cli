"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const prettier_1 = __importDefault(require("prettier"));
const is_dir_1 = __importDefault(require("../util/is-dir"));
const find_files_1 = __importDefault(require("../util/find-files"));
const options_1 = __importDefault(require("./options"));
const Parser = {
    '.xml': 'html',
    '.html': 'html',
    '.ejs': 'html',
    '.js': 'babel',
    '.json': 'json',
    '.md': 'markdown',
    '.conf': 'nginx',
    '.ts': 'typescript',
    '.yml': 'yaml',
    '.yaml': 'yaml',
    '.jsx': 'babel', // for react.jsx
};
const Extnames = Object.keys(Parser);
function format(filepath) {
    try {
        const extname = path_1.default.extname(filepath);
        if (!Extnames.includes(extname)) {
            return null;
        }
        const content = fs_1.default.readFileSync(filepath, 'utf-8');
        const realOptions = Object.assign(Object.assign({}, options_1.default), { parser: Parser[extname], ignorePath: path_1.default.resolve(__dirname, '../../public/.prettierignore') });
        if (extname === '.conf') {
            realOptions.plugins = realOptions.plugins || [];
            realOptions.plugins.push(
            // @ts-ignore
            require.resolve('../../public/plugin/ng.js'));
        }
        if (extname === '.xml') {
            realOptions.plugins = realOptions.plugins || [];
            realOptions.plugins.push(
            // @ts-ignore
            require.resolve('@prettier/plugin-xml'));
        }
        const newCotent = prettier_1.default.format(content, realOptions);
        fs_1.default.writeFileSync(filepath, newCotent, 'utf-8');
        return null;
    }
    catch (e) {
        return e;
    }
}
function formats(filepaths) {
    const errors = [];
    for (let i = 0, len = filepaths.length; i < len; i++) {
        let filepath = filepaths[i];
        const err = format(filepath);
        err && errors.push(err);
    }
    return errors;
}
function default_1(filepaths, cwd) {
    const errors = [];
    for (let i = 0, len = filepaths.length; i < len; i++) {
        const filepath = filepaths[i];
        const exists = fs_1.default.existsSync(filepath);
        if (exists) {
            if ((0, is_dir_1.default)(filepath)) {
                const currentFilepaths = (0, find_files_1.default)(filepath);
                const currentErrors = formats(currentFilepaths);
                errors.push(...currentErrors);
            }
            else {
                const err = format(filepath);
                err && errors.push(err);
            }
        }
    }
    return errors;
}
exports.default = default_1;
