"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const html_webpack_plugin_1 = __importDefault(require("html-webpack-plugin"));
const webpack_subresource_integrity_1 = require("webpack-subresource-integrity");
const cheerio_1 = require("cheerio");
const PLUGIN_NAME = 'CspWebpackPlugin';
class CspWebpackPlugin {
    constructor(options) {
        this.content = options.content;
    }
    apply(compiler) {
        const that = this;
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
                    const $ = (0, cheerio_1.load)(html);
                    $('head').append(`<meta http-equiv="Content-Security-Policy" content="${that.content}">`);
                    data.html = $.html();
                    cb(null, data);
                });
            }
        });
    }
}
const defaults = function () {
    return {
        csp: "script-src 'self' 'unsafe-inline'",
    };
};
function default_1(api, options) {
    api.chainWebpack((chain) => {
        if (api.isProd) {
            options = Object.assign({}, defaults(), options);
            const cspContent = options.csp;
            chain.plugin('csp-plugin').use(CspWebpackPlugin, [
                {
                    content: cspContent,
                },
            ]);
            chain.output.crossOriginLoading('anonymous');
            chain.plugin('subresource-integrity').use(webpack_subresource_integrity_1.SubresourceIntegrityPlugin, [
                {
                    hashFuncNames: ['sha384'],
                    enabled: true,
                    // @ts-ignore
                    hashLoading: 'lazy',
                },
            ]);
        }
    });
}
exports.default = default_1;
