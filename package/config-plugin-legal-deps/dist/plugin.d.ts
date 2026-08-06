declare type Config = Array<{
    name: string;
    version: string;
}>;
export declare type LegalDepsWebpackPluginConfig = Record<string, string>;
export default class LegalDepsWebpackPlugin {
    config: Config;
    constructor(config: Record<string, string> | string);
    apply(compiler: any): void;
}
export {};
