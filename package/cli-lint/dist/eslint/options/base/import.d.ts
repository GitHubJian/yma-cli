declare const _default: {
    plugins: string[];
    rules: {
        'import/no-unresolved': string;
        'import/named': string;
        'import/default': string;
        'import/namespace': string;
        'import/no-restricted-paths': string;
        'import/no-absolute-path': string;
        'import/no-dynamic-require': string;
        'import/no-internal-modules': string;
        'import/no-webpack-loader-syntax': string;
        'import/export': string;
        'import/no-named-as-default': string;
        'import/no-named-as-default-member': string;
        'import/no-deprecated': string;
        'import/no-extraneous-dependencies': string;
        'import/no-mutable-exports': string;
        'import/unambiguous': string;
        'import/no-commonjs': string;
        'import/no-amd': string;
        'import/no-nodejs-modules': string;
        'import/first': string;
        'import/no-duplicates': string;
        'import/no-namespace': string;
        'import/extensions': (string | {
            js: string;
            jsx: string;
            es: string;
        })[];
        'import/order': (string | {
            groups: string[];
        })[];
        'import/newline-after-import': string;
        'import/prefer-default-export': string;
        'import/max-dependencies': string;
        'import/no-unassigned-import': string;
        'import/no-named-default': string;
    };
    overrides: {
        files: string[];
        rules: {
            'import/unambiguous': string;
            'import/no-commonjs': string;
        };
    }[];
};
export = _default;
