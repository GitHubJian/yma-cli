"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.merge = void 0;
/**
 * @file util/merge.js
 * @desc 合并对象
 */
const deepmerge_1 = __importDefault(require("deepmerge"));
/**
 * 合并数组
 * @param {Array<unknown>} a
 * @param {Array<unknown>} b
 * @returns {Array<unknown>}
 */
const mergeArrayWithDedupe = (a, b) => Array.from(new Set([...a, ...b]));
/**
 * 合并数据
 * @param {Partial<unknown>} x 待合并数据
 * @param {Partial<unknown>} y 待合并数据
 * @returns {unknown}
 */
function merge(x, y) {
    return (0, deepmerge_1.default)(x, y, { arrayMerge: mergeArrayWithDedupe });
}
exports.merge = merge;
