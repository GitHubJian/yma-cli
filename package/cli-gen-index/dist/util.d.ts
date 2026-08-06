import { Filetype } from './gen';
export declare function isTSRepo(rootDir: string): boolean;
export declare function camelCase(str: string): string;
export declare function pascalCase(str: string): string;
interface FindExportedFileOptions {
    filetype: Filetype;
    ignore: string[];
}
export declare function findExportedFile(dir: string, options: FindExportedFileOptions): string[];
export {};
