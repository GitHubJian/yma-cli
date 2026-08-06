"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const html_webpack_plugin_1 = __importDefault(require("html-webpack-plugin"));
const cheerio_1 = require("cheerio");
const create_script_tag_1 = __importDefault(require("./create-script-tag"));
const PLUGIN_NAME = 'FlexibleWebpackPlugin';
class FlexibleWebpackPlugin {
    constructor(options = {}) {
        this.isUglify = !!options.isUglify;
    }
    apply(compiler) {
        let HWPCtor;
        compiler.hooks.environment.tap(PLUGIN_NAME, function () {
            const plugins = compiler.options.plugins;
            for (let i = 0, len = plugins.length; i < len; i++) {
                let plugin = plugins[i];
                // @ts-ignore
                if (plugin.__pluginConstructorName == html_webpack_plugin_1.default.name) {
                    if (!HWPCtor) {
                        HWPCtor = plugin.constructor;
                    }
                }
            }
        });
        compiler.hooks.compilation.tap(PLUGIN_NAME, compilation => {
            if (HWPCtor) {
                const beforeEmit = HWPCtor.getHooks(compilation).beforeEmit;
                beforeEmit.tapAsync(PLUGIN_NAME, (data, cb) => {
                    let html = data.html;
                    const replacement = (0, create_script_tag_1.default)(this.isUglify);
                    const $ = (0, cheerio_1.load)(html);
                    $('head').append(replacement);
                    data.html = $.html();
                    cb(null, data);
                });
            }
        });
    }
}
exports.default = FlexibleWebpackPlugin;
