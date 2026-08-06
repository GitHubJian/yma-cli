declare const _default: {
    extends: never[];
    ignoreFiles: string[];
    plugins: string[];
    rules: {
        'at-rule-empty-line-before': (string | {
            except: string[];
            ignore: string[];
        })[];
        'at-rule-name-case': string;
        'at-rule-name-space-after': string;
        'at-rule-semicolon-newline-after': string;
        'block-closing-brace-empty-line-before': string;
        'block-closing-brace-newline-after': string;
        'block-closing-brace-newline-before': string;
        'block-closing-brace-space-before': string;
        'block-opening-brace-newline-after': string;
        'block-opening-brace-space-after': string;
        'block-opening-brace-space-before': string;
        'color-hex-case': string;
        'color-hex-length': string;
        'comment-empty-line-before': (string | {
            except: string[];
            ignore: string[];
        })[];
        'comment-whitespace-inside': string;
        'custom-property-empty-line-before': (string | {
            except: string[];
            ignore: string[];
        })[];
        'declaration-bang-space-after': string;
        'declaration-bang-space-before': string;
        'declaration-block-semicolon-newline-after': string;
        'declaration-block-semicolon-space-after': string;
        'declaration-block-semicolon-space-before': string;
        'declaration-block-single-line-max-declarations': number;
        'declaration-block-trailing-semicolon': string;
        'declaration-colon-newline-after': string;
        'declaration-colon-space-after': string;
        'declaration-colon-space-before': string;
        'declaration-empty-line-before': (string | {
            except: string[];
            ignore: string[];
        })[];
        'function-comma-newline-after': string;
        'function-comma-space-after': string;
        'function-comma-space-before': string;
        'function-max-empty-lines': number;
        'function-name-case': string;
        'function-parentheses-newline-inside': string;
        'function-parentheses-space-inside': string;
        'function-whitespace-after': string;
        indentation: number;
        'length-zero-no-unit': boolean;
        'max-empty-lines': number;
        'media-feature-colon-space-after': string;
        'media-feature-colon-space-before': string;
        'media-feature-name-case': string;
        'media-feature-parentheses-space-inside': string;
        'media-feature-range-operator-space-after': string;
        'media-feature-range-operator-space-before': string;
        'media-query-list-comma-newline-after': string;
        'media-query-list-comma-space-after': string;
        'media-query-list-comma-space-before': string;
        'no-eol-whitespace': boolean;
        'no-missing-end-of-source-newline': boolean;
        'number-leading-zero': string;
        'number-no-trailing-zeros': boolean;
        'property-case': string;
        'rule-empty-line-before': (string | {
            except: string[];
            ignore: string[];
        })[];
        'selector-attribute-brackets-space-inside': string;
        'selector-attribute-operator-space-after': string;
        'selector-attribute-operator-space-before': string;
        'selector-combinator-space-after': string;
        'selector-combinator-space-before': string;
        'selector-descendant-combinator-no-non-space': boolean;
        'selector-list-comma-newline-after': string;
        'selector-list-comma-space-before': string;
        'selector-max-empty-lines': number;
        'selector-pseudo-class-case': string;
        'selector-pseudo-class-parentheses-space-inside': string;
        'selector-pseudo-element-case': string;
        'selector-pseudo-element-colon-notation': string;
        'selector-type-case': string;
        'unit-case': string;
        'value-list-comma-newline-after': string;
        'value-list-comma-space-after': string;
        'value-list-comma-space-before': string;
        'value-list-max-empty-lines': number;
        'at-rule-no-unknown': (boolean | {
            ignoreAtRules: string[];
        })[];
        'block-no-empty': boolean;
        'color-no-invalid-hex': null;
        'comment-no-empty': boolean;
        'declaration-block-no-duplicate-properties': (boolean | {
            ignore: string[];
        })[];
        'declaration-block-no-shorthand-property-overrides': boolean;
        'font-family-no-duplicate-names': boolean;
        'function-calc-no-unspaced-operator': boolean;
        'function-linear-gradient-no-nonstandard-direction': boolean;
        'keyframe-declaration-no-important': boolean;
        'media-feature-name-no-unknown': boolean;
        'no-duplicate-at-import-rules': boolean;
        'no-duplicate-selectors': boolean;
        'no-empty-source': boolean;
        'no-extra-semicolons': boolean;
        'no-invalid-double-slash-comments': boolean;
        'property-no-unknown': (boolean | {
            ignoreProperties: string[];
        })[];
        'selector-pseudo-class-no-unknown': (boolean | {
            ignorePseudoClasses: string[];
        })[];
        'selector-pseudo-element-no-unknown': boolean;
        'selector-type-no-unknown': (boolean | {
            ignoreTypes: RegExp;
        })[];
        'string-no-newline': boolean;
        'unit-no-unknown': (boolean | {
            ignoreUnits: string[];
        })[];
        'order/order': ((string | {
            type: string;
            name: string;
        })[] | {
            severity: string;
        })[];
        'order/properties-order': (string[] | {
            unspecified: string;
            severity: string;
        })[];
    };
};
export = _default;
