"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const info_webpack_plugin_1 = __importDefault(require("./info-webpack-plugin"));
function default_1(api, pluginOptions = {}) {
    api.chainWebpack((chain) => {
        if (api.isProd) {
            chain
                .plugin('info-webpack')
                .use(info_webpack_plugin_1.default, [pluginOptions]);
        }
    });
}
exports.default = default_1;
