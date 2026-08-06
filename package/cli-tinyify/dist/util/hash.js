"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createContentHash = void 0;
/**
 * @file util/hash.js
 * @desc 生成 hash
 */
const crypto_1 = __importDefault(require("crypto"));
/**
 * 生成 MD5 Hash
 * @param {Buffer} source 二进制文件内容
 * @returns
 */
// eslint-disable-next-line no-undef
function createContentHash(source) {
    const hash = crypto_1.default.createHash('md5');
    hash.update(source);
    return hash.digest('hex');
}
exports.createContentHash = createContentHash;
