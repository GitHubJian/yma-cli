import PluginAPI from 'yma-config-plugin';
export interface Options {
    forceEnabled?: boolean;
    autarkies: string[];
}
export default function (api: PluginAPI, options?: Partial<Options>): void;
