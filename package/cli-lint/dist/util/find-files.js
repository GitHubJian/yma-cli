"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const glob_1 = __importDefault(require("glob"));
function findFiles(dir) {
    const pattern = '**/**';
    const files = glob_1.default.sync(pattern, {
        cwd: dir,
        absolute: true,
        nodir: true,
        ignore: ['**/node_modules/**', '**/output/**', '**/dist/**', '**/*.d.ts'],
    });
    return files;
}
exports.default = findFiles;
