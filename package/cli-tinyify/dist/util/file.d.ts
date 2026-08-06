/**
 * @file util/file.js
 * @desc 文件操作
 */
/// <reference types="node" />
/**
 * 读取文件
 * @param {string} filepath 文件路径
 * @returns {string | null}
 */
export declare function readFile(filepath: string): string | null;
/**
 * 写入文件
 * @param {string} filepath 文件路径
 * @param {string} content UTF8类型文件内容
 */
export declare function writeFile(filepath: string, content: string): void;
/**
 * 读取 Image 文件
 * @param {string} filepath 文件路径
 * @returns {Buffer | null}
 */
export declare function readImageFile(filepath: string): Buffer | null;
/**
 * 写入 Image 文件
 * @param {string} filepath 文件路径
 * @param {Buffer} buffer 二进制文件内容
 */
export declare function writeImageFile(filepath: string, buffer: Buffer): void;
