"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VCosnoleWebpackPlugin = void 0;
const vconsole_webpack_plugin_1 = __importDefault(require("./vconsole-webpack-plugin"));
exports.VCosnoleWebpackPlugin = vconsole_webpack_plugin_1.default;
function default_1(api) {
    api.chainWebpack((chain) => {
        if (!api.isProd) {
            chain.plugin('vconsole-plugin').use(vconsole_webpack_plugin_1.default, []);
        }
    });
}
exports.default = default_1;
