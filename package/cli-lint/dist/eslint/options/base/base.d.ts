declare const _default: {
    parser: string;
    parserOptions: {
        sourceType: string;
        ecmaFeatures: {
            jsx: boolean;
        };
        requireConfigFile: boolean;
    };
    plugins: string[];
    env: {
        browser: boolean;
        node: boolean;
        es6: boolean;
    };
    rules: {
        indent: (string | number | {
            SwitchCase: number;
        })[];
        'indent-legacy': string;
        'generator-star-spacing': (string | {
            before: boolean;
            after: boolean;
        })[];
        '@babel/new-cap': (string | {
            capIsNewExceptions: string[];
        })[];
        'array-bracket-spacing': string[];
        '@babel/object-curly-spacing': string[];
        'arrow-parens': string[];
        'no-console': (string | {
            allow: string[];
        })[];
        'no-constant-condition': string;
        'comma-dangle': (string | {
            arrays: string;
            objects: string;
            imports: string;
            exports: string;
            functions: string;
        })[];
        'no-debugger': string;
        'no-dupe-keys': string;
        'no-empty-character-class': string;
        'no-ex-assign': string;
        'no-extra-boolean-cast': string;
        'no-func-assign': string;
        'no-inner-declarations': string;
        'no-invalid-regexp': string;
        'no-negated-in-lhs': string;
        'no-obj-calls': string;
        'no-sparse-arrays': string;
        'no-unreachable': string;
        'no-unreachable-loop': string;
        'use-isnan': string;
        'valid-typeof': string;
        curly: string[];
        eqeqeq: string[];
        'guard-for-in': string;
        'no-else-return': string;
        'no-labels': (string | {
            allowLoop: boolean;
        })[];
        'no-eval': string;
        'no-extend-native': string;
        'no-extra-bind': string;
        'no-implied-eval': string;
        'no-iterator': string;
        'no-irregular-whitespace': string;
        'no-lone-blocks': string;
        'no-loop-func': string;
        'no-multi-str': string;
        'no-native-reassign': string;
        'no-new-wrappers': string;
        'no-octal': string;
        'no-octal-escape': string;
        'no-proto': string;
        'no-redeclare': string;
        'no-self-compare': string;
        'no-unneeded-ternary': string;
        'no-with': string;
        radix: string;
        'wrap-iife': string[];
        'no-delete-var': string;
        'no-dupe-args': string;
        'no-duplicate-case': string;
        'no-label-var': string;
        'no-shadow-restricted-names': string;
        'no-undef': string;
        'no-undef-init': string;
        'no-unused-vars': (string | {
            vars: string;
            args: string;
        })[];
        'no-use-before-define': string[];
        'brace-style': {}[];
        'comma-spacing': (string | {
            before: boolean;
            after: boolean;
        })[];
        'comma-style': string[];
        'new-parens': string;
        'no-array-constructor': string;
        'no-multi-spaces': (string | {
            exceptions: {
                Property: boolean;
                BinaryExpression: boolean;
                VariableDeclarator: boolean;
            };
        })[];
        'no-new-object': string;
        'func-call-spacing': string;
        'no-trailing-spaces': string;
        'no-extra-parens': string;
        'no-mixed-spaces-and-tabs': string;
        'one-var': string[];
        'operator-linebreak': string[];
        quotes: (string | {
            avoidEscape: boolean;
        })[];
        semi: string[];
        'semi-spacing': string;
        'keyword-spacing': string;
        'key-spacing': (string | {
            beforeColon: boolean;
            afterColon: boolean;
        })[];
        'space-before-function-paren': (string | {
            anonymous: string;
            named: string;
            asyncArrow: string;
        })[];
        'space-before-blocks': string[];
        'computed-property-spacing': string[];
        'space-in-parens': string[];
        'space-unary-ops': string;
        'spaced-comment': (string | {
            exceptions: string[];
            block: {
                balanced: boolean;
            };
        })[];
        'max-nested-callbacks': (string | number)[];
        'max-depth': (string | number)[];
        'max-len': (string | number | {
            ignoreUrls: boolean;
            ignorePattern: string;
        })[];
        'max-params': (string | number)[];
        'space-infix-ops': string;
        'dot-notation': (string | {
            allowKeywords: boolean;
            allowPattern: string;
        })[];
        'arrow-spacing': string;
        'constructor-super': string;
        'no-confusing-arrow': (string | {
            allowParens: boolean;
        })[];
        'no-class-assign': string;
        'no-const-assign': string;
        'no-dupe-class-members': string;
        'no-this-before-super': string;
        'no-var': string;
        'no-duplicate-imports': string;
        'prefer-rest-params': string;
        'unicode-bom': string;
        'max-statements-per-line': string;
        'no-useless-constructor': string;
    };
    overrides: {
        files: string[];
        env: {
            es6: boolean;
            jest: boolean;
        };
    }[];
};
export default _default;
