export declare type ZipWebpackPluginOptions = Partial<{
    foldername: string;
    others: string[];
    ziptype: 'zip' | 'tar' | 'tar.gz';
    includes: string[];
    timestamp: boolean;
}>;
declare class ZipWebpackPlugin {
    options: ZipWebpackPluginOptions;
    constructor(options: ZipWebpackPluginOptions);
    apply(compiler: any): void;
}
export default ZipWebpackPlugin;
