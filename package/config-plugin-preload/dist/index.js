"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const preload_webpack_plugin_1 = __importDefault(require("./preload-webpack-plugin"));
function default_1(api, options = {}) {
    api.chainWebpack((chain) => {
        if (options.forceEnabled === true || api.isProd) {
            chain.plugin('preload-plugin').use(preload_webpack_plugin_1.default, [options]);
        }
    });
}
exports.default = default_1;
