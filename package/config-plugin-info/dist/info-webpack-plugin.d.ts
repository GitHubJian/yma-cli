export declare type PluginOptions = Record<string, any>;
export default class InfoWebpackPlugin {
    filename: string;
    options: Record<string, any>;
    constructor(options?: PluginOptions);
    apply(compiler: any): void;
    handleThisCompilation(compilation: any): void;
    handleProcessAssetsReport(compilation: any): Promise<void>;
}
