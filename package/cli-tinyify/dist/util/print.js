"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.printRepeated = exports.printTinyify = exports.print = void 0;
/**
 * @file util/print.js
 * @desc 打印控制台日志
 */
/* eslint-disable no-console */
const cli_table_1 = __importDefault(require("cli-table"));
const chalk_1 = __importDefault(require("chalk"));
const format_1 = require("./format");
/**
 * 输出控制台信息
 * @param {string} message 日志信息
 * @param {Method} method 控制台方法
 */
function print(message, method = 'log') {
    console[method](message);
}
exports.print = print;
/**
 * 对象key进行排序
 * @param {Record<string, unknown>} obj 对象
 * @param {string[]} keyOrder key数组
 * @param {boolean} dontSortByUnicode 是否通过 unicode 排序
 * @returns {Record<string, unknown>}
 */
function sortObject(obj, keyOrder, dontSortByUnicode) {
    const res = {};
    if (keyOrder) {
        keyOrder.forEach(key => {
            if (Object.prototype.hasOwnProperty.call(obj, key)) {
                res[key] = obj[key];
                delete obj[key];
            }
        });
    }
    const keys = Object.keys(obj);
    !dontSortByUnicode && keys.sort();
    keys.forEach(key => {
        res[key] = obj[key];
    });
    return res;
}
const MAX_LIMIT_SIZE = 1024 * 1024;
/**
 * 打印已经被压缩的图片信息
 * @param {Result[]} results 信息
 * @param {number} maxLimitSize 最大值
 */
function printTinyify(results, maxLimitSize = MAX_LIMIT_SIZE) {
    const table = new cli_table_1.default({
        head: ['file path', 'old size', 'new size', 'ratio', 'error', 'repeated'].map(function (msg) {
            return chalk_1.default.green(msg);
        }),
    });
    results.forEach(function (res) {
        const oldSize = res.source.byteLength || 1;
        const newSize = res.data.byteLength || 0;
        table.push(Object.values(sortObject({
            input: res.error || res.repeated ? chalk_1.default.red(res.input) : res.input,
            oldSize: (0, format_1.formatSize)(oldSize),
            newSize: newSize > maxLimitSize ? chalk_1.default.red((0, format_1.formatSize)(newSize)) : (0, format_1.formatSize)(newSize),
            ratio: (0, format_1.formatRatio)(oldSize, newSize),
            error: !!res.error,
            repeated: res.repeated || '',
        }, ['input', 'oldSize', 'newSize', 'ratio', 'error', 'repeated'])));
    });
    print(table.toString());
}
exports.printTinyify = printTinyify;
/**
 * 打印冲虚图片信息
 * @param {Repeated[]} repeateds 信息
 */
function printRepeated(repeateds) {
    const table = new cli_table_1.default({
        colAligns: ['left', 'center', 'left'],
        head: ['source path', 'to', 'target path'].map(function (msg) {
            return chalk_1.default.green(msg);
        }),
    });
    repeateds.forEach(function (repeated) {
        table.push([repeated.input, '→', repeated.repeated]);
    });
    print(table.toString());
    return;
}
exports.printRepeated = printRepeated;
