"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const css_minimizer_webpack_plugin_1 = __importDefault(require("css-minimizer-webpack-plugin"));
const yma_shared_util_1 = require("yma-shared-util");
const get_asset_path_1 = __importDefault(require("../util/get-asset-path"));
// 全局搜索 GLOBAL_BROWSERS_LIST，默认值
const GLOBAL_BROWSERS_LIST = [
    'Chrome >= 46',
    'Firefox >= 45',
    'Safari >= 10',
    'Edge >= 13',
    'iOS >= 10',
    'Electron >= 0.36',
];
const isTiled = process.env.YMA_OUTPUT_TILED == 'true';
function postcssGlobalSelector(options) {
    const prefix = options.prefix;
    const fallback = options.fallback;
    return {
        postcssPlugin: 'postcss-global-selector',
        Rule(rule) {
            if (prefix.length > 0) {
                fallback(rule);
                rule.selectors = rule.selectors.map(selector => {
                    if (['html', 'body'].includes(selector)) {
                        return `${prefix}-${selector}`;
                    }
                    if (selector.indexOf(prefix) > -1 || selector.indexOf('ignore') !== -1) {
                        return selector;
                    }
                    return `${prefix}-html ${selector}`;
                });
            }
        },
    };
}
function default_1(api) {
    api.chainWebpack((chain) => {
        const shadowMode = false;
        const sourceMap = false;
        const { publicPath, extract = api.isProd, loaderOptions = {} } = api.projectOptions.css || {};
        const shouldExtract = extract !== false && !shadowMode;
        let filename;
        if (isTiled) {
            filename = `[name]${api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.css`;
        }
        else {
            filename = (0, get_asset_path_1.default)(`css/[name]${api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.css`, api.projectOptions.assetsDir);
        }
        const extractOptions = Object.assign({
            filename,
            chunkFilename: filename,
        }, extract && typeof extract === 'object' ? extract : {});
        const cssPublicPath = publicPath
            ? publicPath
            : '../'.repeat(extractOptions.filename.replace(/^\.[\/\\]/, '').split(/[\/\\]/g).length - 1);
        const plugins = [];
        const postcssLoaderOptions = loaderOptions.postcss || {};
        const browsers = (0, yma_shared_util_1.loadOptions)('browserslist.config.js', api.context) || GLOBAL_BROWSERS_LIST;
        plugins.push([
            'postcss-preset-env',
            {
                browsers: browsers,
            },
        ]);
        plugins.push([
            postcssGlobalSelector({
                prefix: postcssLoaderOptions.prefix || '',
                fallback: postcssLoaderOptions.fallback || function () { },
            }),
        ]);
        const postcssOptions = {
            postcssOptions: {
                plugins: plugins,
            },
        };
        function createCSSRule(lang, test, loader, options = {}) {
            function applyLoaders(rule) {
                if (shouldExtract) {
                    rule.use('extract-css-loader')
                        .loader(require.resolve('mini-css-extract-plugin/dist/loader.js'))
                        .options({
                        publicPath: cssPublicPath,
                        esModule: false,
                    });
                }
                else {
                    rule.use('style-loader').loader(require.resolve('style-loader')).options({});
                }
                rule.use('css-loader').loader(require.resolve('css-loader')).options({
                    sourceMap,
                });
                rule.use('postcss-loader').loader(require.resolve('postcss-loader')).options(Object.assign({
                    sourceMap,
                }, postcssOptions));
                if (loader) {
                    let resolvedLoader;
                    try {
                        resolvedLoader = require.resolve(loader);
                    }
                    catch (error) {
                        resolvedLoader = loader;
                    }
                    rule.use(loader).loader(resolvedLoader).options(Object.assign({
                        sourceMap,
                    }, options));
                }
            }
            const baseRule = chain.module.rule(lang).test(test);
            const vueNormalRule = baseRule.oneOf('vue').resourceQuery(/\?vue/);
            applyLoaders(vueNormalRule);
            const normalRule = baseRule.oneOf('normal');
            applyLoaders(normalRule);
        }
        createCSSRule('css', /\.css$/);
        createCSSRule('scss', /\.scss$/, 'sass-loader', Object.assign({}, loaderOptions.scss || loaderOptions.sass));
        createCSSRule('less', /\.less$/, 'less-loader');
        if (shouldExtract) {
            chain.plugin('extract-css').use(require('mini-css-extract-plugin'), [extractOptions]);
            if (api.isProd) {
                chain.optimization.minimizer('css').use(css_minimizer_webpack_plugin_1.default, [
                    // @ts-expect-error
                    {
                        minimizerOptions: {
                            preset: [
                                'default',
                                {
                                    mergeLonghand: false,
                                    cssDeclarationSorter: false,
                                },
                            ],
                        },
                    },
                ]);
            }
        }
    });
}
exports.default = default_1;
