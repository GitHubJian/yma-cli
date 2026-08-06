declare const _default: {
    extends: string[];
} & {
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
export = _default;
