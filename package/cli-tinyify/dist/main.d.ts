/**
 * @file index.js
 * @desc 压缩
 */
/// <reference types="node" />
export interface Repeated {
    input: string;
    repeated: string;
}
export interface Filted {
    input: string;
    source: Buffer;
    oldHash: string;
}
export interface Result {
    input: string;
    source: Buffer;
    oldHash: string;
    newHash: string;
    data: Uint8Array;
    error?: Error;
    repeated?: string;
}
interface TinyifyOptions {
    cwd: string;
}
/**
 * 压缩
 * @param {string[]} allInputs 待处理图片绝对路径
 * @param {Options} opts 配置信息
 */
export declare function tinyify(allInputs: string[], tokens: string[], opts: TinyifyOptions): Promise<void>;
interface CLIOptions {
    cwd: string;
    folders: string[];
}
/**
 * main
 * @param {Options} opts 配置信息
 */
export default function main(cliOpts: CLIOptions): Promise<void>;
export {};
