"use strict";
/**
 * @file util/file.js
 * @desc 文件操作
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.writeImageFile = exports.readImageFile = exports.writeFile = exports.readFile = void 0;
/* eslint-disable no-undef */
const fs_1 = __importDefault(require("fs"));
const fs_extra_1 = __importDefault(require("fs-extra"));
/**
 * 读取文件
 * @param {string} filepath 文件路径
 * @returns {string | null}
 */
function readFile(filepath) {
    try {
        return fs_extra_1.default.readFileSync(filepath, 'utf-8');
    }
    catch (e) {
        // TODO log
        return null;
    }
}
exports.readFile = readFile;
/**
 * 写入文件
 * @param {string} filepath 文件路径
 * @param {string} content UTF8类型文件内容
 */
function writeFile(filepath, content) {
    try {
        fs_extra_1.default.writeFileSync(filepath, content, 'utf-8');
    }
    catch (error) {
        // TODO log
    }
}
exports.writeFile = writeFile;
/**
 * 读取 Image 文件
 * @param {string} filepath 文件路径
 * @returns {Buffer | null}
 */
function readImageFile(filepath) {
    try {
        return fs_1.default.readFileSync(filepath);
    }
    catch (e) {
        // TODO log
        return null;
    }
}
exports.readImageFile = readImageFile;
/**
 * 写入 Image 文件
 * @param {string} filepath 文件路径
 * @param {Buffer} buffer 二进制文件内容
 */
function writeImageFile(filepath, buffer) {
    try {
        fs_extra_1.default.writeFileSync(filepath, buffer);
    }
    catch (error) {
        // TODO log
    }
}
exports.writeImageFile = writeImageFile;
