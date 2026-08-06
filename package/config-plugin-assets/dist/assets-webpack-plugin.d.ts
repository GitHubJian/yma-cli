import webpack from 'webpack';
declare class AssetsWebpackPlugin {
    assetNames: Map<string, string>;
    assets: Record<string, string>;
    compiler: webpack.Compiler;
    currentAsset: any;
    constructor(options?: {});
    apply(compiler: webpack.Compiler): void;
    handleThisCompilation(compilation: any): void;
    handleProcessAssetsReport(compilation: any): Promise<void>;
    processAssetsByChunkName(assets: any, hmrFiles: any): Map<string, string>;
    getExtension(filename: any): string;
    set(key: any, value: any): this;
    emitAssetsManifest(compilation: any): Promise<void>;
    getCompilationAssets(compilation: any): {
        assets: any;
        hmrFiles: Set<unknown>;
    };
    processStatsAssets(assets: any): void;
    toString(): string;
    toJSON(): Record<string, string>;
}
export default AssetsWebpackPlugin;
