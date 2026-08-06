"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assets_webpack_plugin_1 = __importDefault(require("./assets-webpack-plugin"));
function default_1(api, options = {}) {
    api.chainWebpack((chain) => {
        if (options.forceEnabled === true || api.isProd) {
            chain.plugin('assets-plugin').use(assets_webpack_plugin_1.default, [options]);
        }
    });
}
exports.default = default_1;
