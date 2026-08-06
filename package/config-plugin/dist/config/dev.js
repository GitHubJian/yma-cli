"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const webpack_1 = require("webpack");
function default_1(api) {
    api.chainWebpack((chain) => {
        if (!api.isProd) {
            // @ts-ignore
            chain.devtool('eval-cheap-module-source-map');
            chain.plugin('hmr').use(webpack_1.HotModuleReplacementPlugin);
            chain.output.globalObject("(typeof self !== 'undefined' ? self : this)");
            chain.plugin('progress').use(webpack_1.ProgressPlugin);
        }
    });
}
exports.default = default_1;
