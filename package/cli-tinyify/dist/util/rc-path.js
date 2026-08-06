"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRcPath = void 0;
/**
 * @file util/rc-path
 * @desc 读取rc文件
 */
const path_1 = __importDefault(require("path"));
const os_1 = __importDefault(require("os"));
/**
 * 获取 RC 文件绝对路径
 * @param {string} file 文件名
 * @returns {string} 文件路径
 */
function getRcPath(filename) {
    return path_1.default.join(os_1.default.homedir(), filename);
}
exports.getRcPath = getRcPath;
