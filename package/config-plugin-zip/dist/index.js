"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const zip_webpack_plugin_1 = __importDefault(require("./zip-webpack-plugin"));
function default_1(api, options = {}) {
    api.chainWebpack((chain) => {
        chain.plugin('flexible').use(zip_webpack_plugin_1.default, [options]);
    });
}
exports.default = default_1;
