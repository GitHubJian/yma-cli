"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isTSRepo = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
function isTSRepo(cwd) {
    const tsconfig = path_1.default.relative(cwd, 'tsconfig.json');
    return fs_1.default.existsSync(tsconfig) && fs_1.default.statSync(tsconfig).isFile();
}
exports.isTSRepo = isTSRepo;
