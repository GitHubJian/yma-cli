"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveCache = exports.loadCache = void 0;
/**
 * @file util/cache.js
 * @desc 操作 CacheFile
 */
const fs_extra_1 = __importDefault(require("fs-extra"));
/**
 * 加载缓存文件
 * @param {string} filepath 文件路径
 * @returns {Cached | null}
 */
function loadCache(filepath) {
    try {
        return fs_extra_1.default.readJsonSync(filepath);
    }
    catch (e) {
        // TODO log
        return null;
    }
}
exports.loadCache = loadCache;
/**
 * 存储缓存文件
 * @param {string} filepath 文件路径
 * @param {Cached} cached 待缓存数据
 * @returns {Cached | null}
 */
function saveCache(filepath, cached) {
    try {
        fs_extra_1.default.writeJsonSync(filepath, cached, 'utf-8');
    }
    catch (error) {
        // TODO log
    }
}
exports.saveCache = saveCache;
