"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
function readPkg(projectDir) {
    const filepath = path_1.default.join(projectDir, 'package.json');
    let pkg;
    try {
        pkg = fs_1.default.readFileSync(filepath, 'utf-8');
    }
    catch (err) {
        throw new Error(`The package.json file at '${filepath}' does not exist`);
    }
    try {
        pkg = JSON.parse(pkg);
    }
    catch (err) {
        throw new Error('The package.json is malformed');
    }
    return pkg;
}
exports.default = readPkg;
