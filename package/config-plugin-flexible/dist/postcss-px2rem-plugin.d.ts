/**
 * @file: postcss-px2rem.js
 * @description 基于 postcss 开发的 process
 */
interface CreatorOptions {
    baseUnit?: number;
    unitPrecision?: number;
}
declare function creator(options?: CreatorOptions): {
    postcssPlugin: string;
    Once: (root: any) => void;
};
declare namespace creator {
    var postcss: boolean;
}
export default creator;
