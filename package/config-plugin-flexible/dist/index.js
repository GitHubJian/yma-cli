"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FlexibleWebpackPlugin = void 0;
const flexible_webpack_plugin_1 = __importDefault(require("./flexible-webpack-plugin"));
exports.FlexibleWebpackPlugin = flexible_webpack_plugin_1.default;
const postcss_px2rem_plugin_1 = __importDefault(require("./postcss-px2rem-plugin"));
function default_1(api, pluginOptions = {}) {
    api.chainWebpack((chain) => {
        const plugin = [
            (0, postcss_px2rem_plugin_1.default)({
                baseUnit: pluginOptions.baseUnit || 100,
                unitPrecision: pluginOptions.unitPrecision || 6,
            }),
        ];
        function updateOptions(lang) {
            function applyOptions(rule) {
                rule.use('postcss-loader').tap(function (loaderOptions) {
                    loaderOptions.postcssOptions = loaderOptions.postcssOptions || {};
                    loaderOptions.postcssOptions.plugins = loaderOptions.postcssOptions.plugins || [];
                    loaderOptions.postcssOptions.plugins.push(plugin);
                    return loaderOptions;
                });
            }
            const vueNormalRule = chain.module.rule(lang).oneOf('vue');
            applyOptions(vueNormalRule);
            const normalRule = chain.module.rule(lang).oneOf('normal');
            applyOptions(normalRule);
        }
        updateOptions('css');
        updateOptions('less');
        chain.plugin('flexible').use(flexible_webpack_plugin_1.default, [
            {
                isUglify: api.isProd,
            },
        ]);
    });
}
exports.default = default_1;
