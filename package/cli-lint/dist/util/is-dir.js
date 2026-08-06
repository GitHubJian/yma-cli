"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
function isDir(filepath) {
    try {
        return fs_1.default.statSync(filepath).isDirectory();
    }
    catch (error) {
        return false;
    }
}
exports.default = isDir;
