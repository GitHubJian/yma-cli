import webpack from 'webpack';
declare class PreloadWebpackPlugin {
    compiler: webpack.Compiler;
    constructor(options?: {});
    apply(compiler: any): void;
    handleThisCompilation(compilation: any): void;
    handleProcessAssetsReport(compilation: any): Promise<void>;
    emitAsset(compilation: any): Promise<void>;
}
export default PreloadWebpackPlugin;
