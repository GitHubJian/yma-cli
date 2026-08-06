/**
 * @file util/format.js
 * @desc 格式化数据
 */
/**
 * 格式化文件大小
 * @param {number} size 文件大小
 * @returns {string}
 */
export declare function formatSize(size?: number): string;
/**
 * 格式化比率大小
 * @param {number} oldSize 旧大小
 * @param {number} newSize 新大小
 * @returns {string}
 */
export declare function formatRatio(oldSize: number, newSize: number): string;
