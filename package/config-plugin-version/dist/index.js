"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const version_plugin_1 = __importDefault(require("./version-plugin"));
function default_1(api) {
    api.chainWebpack((chain) => {
        if (api.isProd) {
            chain.plugin('version-plugin').use(version_plugin_1.default);
        }
    });
}
exports.default = default_1;
