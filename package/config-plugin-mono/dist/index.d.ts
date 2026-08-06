import PluginAPI from 'yma-config-plugin';
export declare function resolveMonoDependencies(context: any): Array<[string, string]>;
export interface Options {
    common: boolean;
}
export default function (api: PluginAPI, options?: Partial<Options>): Promise<void>;
