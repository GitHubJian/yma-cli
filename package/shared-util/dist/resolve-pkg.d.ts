interface PackageJSON {
    [key: string]: unknown;
    readonly name: string;
    readonly version: string;
}
export declare function resolvePkg<T>(context: string): T | PackageJSON | null;
export {};
