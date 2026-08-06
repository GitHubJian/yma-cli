export declare enum Tool {
    COMPONENT = "component",
    UTIL = "util"
}
export declare enum Filetype {
    JS = "js",
    TS = "ts",
    VUE = "vue"
}
export declare enum ExportContentTarget {
    MODULE = "module",
    COMMONJS = "commonjs"
}
export declare enum ExportFilename {
    MAIN = "main",
    INDEX = "index",
    SAME_NAME = "same-name"
}
export declare enum ExportContentType {
    UNITE = "unite",
    INDEPENDENT = "independent"
}
export interface GenerateOptions {
    cwd: string;
    tool: Tool;
    filetype: Filetype.JS;
    exportFilename: ExportFilename;
    exportContentType: ExportContentType;
    exportContentTarget: ExportContentTarget;
    ignore?: string;
}
export default function generate(dir: string, opts: GenerateOptions): void;
