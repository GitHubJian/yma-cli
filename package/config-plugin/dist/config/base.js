"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const webpack_1 = require("webpack");
const case_sensitive_paths_webpack_plugin_1 = __importDefault(require("case-sensitive-paths-webpack-plugin"));
const friendly_errors_webpack_plugin_1 = __importDefault(require("@soda/friendly-errors-webpack-plugin"));
const terser_webpack_plugin_1 = __importDefault(require("terser-webpack-plugin"));
const resolve_local_1 = __importDefault(require("../util/resolve-local"));
const resolve_client_env_1 = __importDefault(require("../util/resolve-client-env"));
function default_1(api) {
    api.chainWebpack((chain) => {
        chain
            .mode(api.mode)
            .context(api.context)
            .output.path(api.resolve(api.projectOptions.outputDir))
            .publicPath(api.projectOptions.publicPath);
        chain.resolve.extensions
            .merge(['.mjs', '.js', '.jsx', '.vue', '.json', '.wasm'])
            .end()
            .modules.add('node_modules')
            .add(api.resolve('node_modules'))
            .add((0, resolve_local_1.default)('node_modules'))
            .end()
            .alias.set('@', api.resolve('src'));
        chain.resolveLoader.modules
            .add('node_modules')
            .add(api.resolve('node_modules'))
            .add((0, resolve_local_1.default)('node_modules'));
        chain.module.noParse(/^(vue|vue-router|vuex|vuex-router-sync)$/);
        chain.resolve.alias.set('vue$', 'vue/dist/vue.esm.js');
        chain.module
            .rule('vue')
            .test(/\.vue$/)
            .use('vue-loader')
            .loader(require.resolve('vue-loader'))
            .options({
            compilerOptions: {
                whitespace: 'condense',
            },
        });
        chain.plugin('vue-loader').use(require('vue-loader').VueLoaderPlugin);
        chain.plugin('define').use(webpack_1.DefinePlugin, [(0, resolve_client_env_1.default)(api.projectOptions)]);
        chain.plugin('case-sensitive-paths').use(case_sensitive_paths_webpack_plugin_1.default);
        chain.plugin('friendly-errors').use(friendly_errors_webpack_plugin_1.default);
        chain.optimization.minimizer('terser').use(terser_webpack_plugin_1.default, [
            // @ts-expect-error
            {
                extractComments: false,
            },
        ]);
    });
}
exports.default = default_1;
