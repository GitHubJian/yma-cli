"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function default_1(api) {
    api.chainWebpack((chain) => {
        if (api.isProd) {
            chain.mode('production').devtool(false);
            chain.optimization.minimize(!!api.cliArgv.minimize);
        }
    });
}
exports.default = default_1;
