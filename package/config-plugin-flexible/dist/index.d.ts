import PluginAPI from 'yma-config-plugin';
import FlexibleWebpackPlugin from './flexible-webpack-plugin';
export interface PluginOptions {
    baseUnit: number;
    unitPrecision: number;
}
export default function (api: PluginAPI, pluginOptions?: Partial<PluginOptions>): void;
export { FlexibleWebpackPlugin };
