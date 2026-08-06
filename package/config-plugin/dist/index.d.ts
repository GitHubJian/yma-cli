import { Configuration } from 'webpack';
import Chain from '../chain';
import Plugin from './plugin';
import { ProjectOptions } from './options';
declare type WebpackChainFn$ = (chain: Chain) => void;
export interface WebpackChainFn extends WebpackChainFn$ {
    enforce?: 'pre' | 'post';
}
export interface CLIArgv {
    minimize: boolean;
    html: boolean;
    entry: 'spa' | 'mpa' | 'dll';
    config: string;
}
export default class PluginAPI {
    mode: 'development' | 'production';
    context: string;
    cliArgv: Partial<CLIArgv>;
    plugins: Array<Plugin<any>>;
    projectOptions: ProjectOptions;
    webpackChainFns: WebpackChainFn[];
    constructor(context: string, mode?: 'development' | 'production', cliArgv?: Partial<CLIArgv>);
    resolve(p: string): string;
    get isProd(): boolean;
    get isDev(): boolean;
    private useBuiltinPlugins;
    private resolvePlugins;
    private use;
    chainWebpack(fn: WebpackChainFn): void;
    private toChainableConfig;
    toConfig(): Promise<Configuration>;
}
export { default as Chain } from '../chain';
export { default as findEntry, EntryType } from './util/find-entry';
export { ProjectOptions } from './options';
