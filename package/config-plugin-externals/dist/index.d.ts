import WebpackAPI from 'yma-config-plugin';
export interface PluginOptions {
    externals?: string[];
}
export default function (api: WebpackAPI, pluginOptions: PluginOptions): void;
