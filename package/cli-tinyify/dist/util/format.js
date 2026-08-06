"use strict";
/**
 * @file util/format.js
 * @desc 格式化数据
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatRatio = exports.formatSize = void 0;
/**
 * 格式化文件大小
 * @param {number} size 文件大小
 * @returns {string}
 */
function formatSize(size = 0) {
    return size < 1024 ? `${size}B` : `${(size / 1024).toFixed(2)}KB`;
}
exports.formatSize = formatSize;
/**
 * 格式化比率大小
 * @param {number} oldSize 旧大小
 * @param {number} newSize 新大小
 * @returns {string}
 */
function formatRatio(oldSize, newSize) {
    try {
        const radio = (oldSize - newSize) / oldSize;
        return (radio * 100).toFixed(2) + '%';
    }
    catch (error) {
        return '0%';
    }
}
exports.formatRatio = formatRatio;
