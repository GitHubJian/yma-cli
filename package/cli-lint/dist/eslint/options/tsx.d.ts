declare const _default: {
    extends: string[];
    parserOptions: {
        project: string;
    };
    rules: {
        'react/jsx-uses-react': number;
        'react/jsx-indent': (number | {
            checkAttributes: boolean;
            indentLogicalExpressions: boolean;
        })[];
        'react/jsx-no-bind': (string | {
            ignoreDOMComponents: boolean;
            ignoreRefs: boolean;
            allowArrowFunctions: boolean;
            allowFunctions: boolean;
            allowBind: boolean;
        })[];
        'react/jsx-indent-props': (number | {
            indentMode: number;
            ignoreTernaryOperator: boolean;
        })[];
        'react/jsx-wrap-multilines': (number | {
            declaration: string;
            assignment: string;
            return: string;
            arrow: string;
            condition: string;
            logical: string;
            prop: string;
        })[];
        '@typescript-eslint/no-explicit-any': number[];
        'import/no-unresolved': number[];
        'import/no-useless-path-segments': (number | {
            noUselessIndex: boolean;
        })[];
        'import/named': number[];
    };
};
export = _default;
