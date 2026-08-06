interface BaseFileInfo {
    input: string;
    oldHash: string;
}
export interface CachedFileInfo extends BaseFileInfo {
    data: string;
    newHash: string;
}
export declare type ExcludeFileInfo = BaseFileInfo;
export interface Cached {
    list?: CachedFileInfo[];
    exclude?: ExcludeFileInfo[];
}
/**
 * 加载缓存文件
 * @param {string} filepath 文件路径
 * @returns {Cached | null}
 */
export declare function loadCache(filepath: string): Cached | null;
/**
 * 存储缓存文件
 * @param {string} filepath 文件路径
 * @param {Cached} cached 待缓存数据
 * @returns {Cached | null}
 */
export declare function saveCache(filepath: string, cached: Cached): void;
export {};
