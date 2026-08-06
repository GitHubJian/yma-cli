"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function default_1(api, pluginOptions) {
    const apply = (chain) => {
        if (pluginOptions.externals && pluginOptions.externals.length > 0) {
            chain.externals(pluginOptions.externals);
        }
    };
    api.chainWebpack(apply);
}
exports.default = default_1;
