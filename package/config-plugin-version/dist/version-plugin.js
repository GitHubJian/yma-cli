"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const webpack_1 = require("webpack");
const html_webpack_plugin_1 = __importDefault(require("html-webpack-plugin"));
const cheerio_1 = require("cheerio");
const entryjs = path_1.default.resolve(__dirname, '../public/version.js');
const EntryKey = '__version__';
const PLUGIN_NAME = 'VersionPlugin';
function timestamp(date) {
    const d = new Date(date);
    const res = [
        d.getFullYear(),
        '-',
        d.getMonth() + 1,
        '-',
        d.getDate(),
        ' ',
        d.getHours(),
        ':',
        d.getMinutes(),
        ':',
        d.getSeconds(),
    ];
    return res.join('');
}
class VersionPlugin {
    apply(compiler) {
        let version = timestamp(new Date());
        let content = JSON.stringify({
            version,
        });
        let HWPCtor;
        compiler.hooks.environment.tap(PLUGIN_NAME, function () {
            const plugins = compiler.options.plugins;
            for (let i = 0, len = plugins.length; i < len; i++) {
                let plugin = plugins[i];
                // @ts-ignore
                if (plugin.__pluginConstructorName == html_webpack_plugin_1.default.name) {
                    if (plugin.userOptions.chunks) {
                        if (Array.isArray(plugin.userOptions.chunks)) {
                            if (!HWPCtor) {
                                HWPCtor = plugin.constructor;
                            }
                            plugin.userOptions.chunks.unshift(EntryKey);
                        }
                    }
                }
            }
        });
        compiler.hooks.entryOption.tap(PLUGIN_NAME, function (context, entry) {
            entry[EntryKey] = {
                import: [entryjs],
            };
            debugger;
            webpack_1.EntryOptionPlugin.applyEntryOption(compiler, context, entry);
            return true;
        });
        compiler.hooks.compilation.tap(PLUGIN_NAME, compilation => {
            compilation.hooks.afterProcessAssets.tap(PLUGIN_NAME, function (assets) {
                // @ts-ignore
                assets[EntryKey + '.json'] = {
                    source: function () {
                        return content;
                    },
                    size: function () {
                        return content.length;
                    },
                };
            });
        });
        // compiler.hooks.watchRun.tapAsync(PLUGIN_NAME, (_, callback) => {
        //     version = timestamp(new Date());
        //     content = JSON.stringify({
        //         version,
        //     });
        //     callback();
        // });
        compiler.hooks.compilation.tap(PLUGIN_NAME, compilation => {
            if (HWPCtor) {
                const beforeEmit = HWPCtor.getHooks(compilation).beforeEmit;
                beforeEmit.tapAsync(PLUGIN_NAME, (data, callback) => {
                    let html = data.html;
                    const $ = (0, cheerio_1.load)(html);
                    $('head').append(`<script>window.__version__="${version}";</script>`);
                    data.html = $.html();
                    callback(null, data);
                });
            }
        });
    }
}
exports.default = VersionPlugin;
