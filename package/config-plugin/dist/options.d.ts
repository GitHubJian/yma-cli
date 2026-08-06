import { Configuration } from 'webpack';
import Config from '../chain';
import { MultiPageConfig } from './config/app';
declare type PluginConfig<T> = string | [string, T?] | {
    request: string;
    resourcePath: string;
    options: T;
};
export declare interface DevServer {
    [index: string]: any;
}
export interface ProjectOptions {
    publicPath: string;
    htmlPublicPath?: string;
    outputDir: string;
    assetsDir: string;
    filenameHashing: boolean;
    svgPaths?: string[];
    page?: MultiPageConfig;
    css?: {
        publicPath?: string;
        extract?: boolean;
        sourceMap?: boolean;
        loaderOptions?: Record<string, any>;
    };
    transpileDependencies?: boolean | Array<string | RegExp>;
    chainWebpack?: (chain: Config) => void;
    configureWebpack?: (config: Configuration) => Configuration;
    plugins?: Array<PluginConfig<any>>;
    presets?: string[];
    devServer?: DevServer;
}
export declare function defaults(): ProjectOptions;
export {};
