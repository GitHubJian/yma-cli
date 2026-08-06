"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const execa_1 = __importDefault(require("execa"));
const yma_shared_util_1 = require("yma-shared-util");
function isWindows() {
    return process.platform === 'win32';
}
function isMacOS() {
    return process.platform === 'darwin';
}
function open() {
    (0, yma_shared_util_1.log)('正在打开文件夹...', '[Open]');
    (0, yma_shared_util_1.log)();
    let stdout;
    let stderr;
    if (isWindows()) {
        const res = execa_1.default.sync('explorer', ['.']);
        stdout = res.stdout;
        stderr = res.stderr;
    }
    else if (isMacOS()) {
        const res = execa_1.default.sync('open', ['.']);
        stdout = res.stdout;
        stderr = res.stderr;
    }
    if (stderr) {
        (0, yma_shared_util_1.error)('打开文件夹失败', '[Open]');
    }
    else {
        (0, yma_shared_util_1.log)('打开文件夹成功', '[Open]');
    }
}
exports.default = open;
