"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegalDepsWebpackPlugin = void 0;
const plugin_1 = __importDefault(require("./plugin"));
exports.LegalDepsWebpackPlugin = plugin_1.default;
function default_1(api, pluginOptions) {
    api.chainWebpack((chain) => {
        chain.plugin('legaldeps').use(plugin_1.default, [pluginOptions]);
    });
}
exports.default = default_1;
