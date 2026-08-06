import { Repeated, Result } from '../main';
declare type Method = 'log' | 'table';
/**
 * 输出控制台信息
 * @param {string} message 日志信息
 * @param {Method} method 控制台方法
 */
export declare function print(message: string, method?: Method): void;
/**
 * 打印已经被压缩的图片信息
 * @param {Result[]} results 信息
 * @param {number} maxLimitSize 最大值
 */
export declare function printTinyify(results: Result[], maxLimitSize?: number): void;
/**
 * 打印冲虚图片信息
 * @param {Repeated[]} repeateds 信息
 */
export declare function printRepeated(repeateds: Repeated[]): void;
export {};
