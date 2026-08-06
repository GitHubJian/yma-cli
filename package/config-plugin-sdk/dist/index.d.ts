import PluginAPI from 'yma-config-plugin';
export interface PluginOptions {
    name: string;
    useDefault: boolean;
    filetype: false | 'hash' | 'min';
}
export default function (api: PluginAPI, pluginOptions?: Partial<PluginOptions>): void;
