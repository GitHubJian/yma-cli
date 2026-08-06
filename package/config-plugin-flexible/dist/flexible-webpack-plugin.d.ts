import webpack from 'webpack';
interface PluginOptions {
    isUglify?: boolean;
}
export default class FlexibleWebpackPlugin {
    isUglify: boolean;
    constructor(options?: PluginOptions);
    apply(compiler: webpack.Compiler): void;
}
export {};
