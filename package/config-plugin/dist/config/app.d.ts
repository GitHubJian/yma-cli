import PluginAPI from '..';
declare type PageEntry = string | string[];
interface PageConfig {
    entry: PageEntry;
    template?: string;
    filename?: string;
    chunks?: string[];
    [key: string]: any;
}
export interface MultiPageConfig {
    [key: string]: PageConfig | string;
}
export default function (api: PluginAPI): Promise<void>;
export {};
