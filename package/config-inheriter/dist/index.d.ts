interface PluginObject {
    request: string;
    resourcePath: string;
    options?: Record<string, any>;
}
export interface ConfigureResult {
    plugins?: PluginObject[];
    [key: string]: any;
}
export declare class Configure {
    props: string[];
    context: string;
    constructor(props: any, context: any);
    load(filename: string, context: string): ConfigureResult;
    private createData;
    private mergeProps;
    private mergePlugins;
    private create;
    private normalize;
    private normalizeData;
    private loadPreset;
    private loadPlugins;
    private loadPlugin;
    private loadData;
    private translate;
}
export default function inherite<T>(filename: string, options?: Partial<{
    context: string;
    props: string[];
}>): T;
export {};
