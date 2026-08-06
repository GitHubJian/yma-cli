/**
 *
 * @param {boolean} strict is strict mode
 * @param {Object} base base JavaScript rules object
 * @param {2|3=} version the fallback version if cannot find the version
 * @returns {Object} the extended Vue rules object
 */
export declare function getRules(strict: any, base?: {}, version?: any): any;
/**
 *
 * @param {boolean} strict is strict mode
 * @param {Object} base base JavaScript rules object
 * @param {2|3=} version the fallback version if cannot find the version
 * @returns {Object} the extended Vue config object

 */
export declare function getConfig(strict: any, base?: {}, version?: any): {
    parser: string;
    parserOptions: {
        parser: string;
        sourceType: string;
        ecmaFeatures: {
            jsx: boolean;
        };
        requireConfigFile: boolean;
    };
    plugins: string[];
    overrides: {
        files: string[];
        rules: {
            indent: string;
        };
    }[];
    rules: any;
};
