import WebpackAPI from 'yma-config-plugin';
interface DllOptions {
    context?: string;
    entries: {
        [key: string]: string | string[];
    };
    outputDir?: '';
}
export interface PluginOptions {
    patterns: DllOptions | DllOptions[];
    isDll?: boolean;
}
export default function (api: WebpackAPI, pluginOptions: PluginOptions): void;
export {};
