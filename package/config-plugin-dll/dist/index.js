"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const webpack_1 = require("webpack");
const html_webpack_tags_plugin_1 = __importDefault(require("html-webpack-tags-plugin"));
const assets_webpack_plugin_1 = __importDefault(require("assets-webpack-plugin"));
const copy_webpack_plugin_1 = __importDefault(require("copy-webpack-plugin"));
function getAssetPath(filePath, assetsDir) {
    return assetsDir ? path_1.default.posix.join(assetsDir, filePath) : filePath;
}
// TODO DLL 模式必须存在 page & context 选项，减少不必要的配置集
// reference name & config 。。。。。。。。。
const DLL_ASSETS_FILENAME = 'dll-assets-manifest.json';
function default_1(api, pluginOptions) {
    const patterns = Array.isArray(pluginOptions.patterns) ? pluginOptions.patterns : [pluginOptions.patterns];
    const apply = (chain) => {
        // 打包 DLL
        if (pluginOptions.isDll) {
            const pattern = patterns[0];
            const outputDir = api.resolve(pattern.outputDir || api.projectOptions.outputDir);
            api.projectOptions.outputDir = outputDir;
            const outputFilename = getAssetPath(`js/[name]-dll${api.isProd && api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.js`, api.projectOptions.assetsDir);
            chain.output.path(outputDir).filename(outputFilename);
            chain.output.delete('chunkFilename');
            const LIBRARY_NAME = '[name]_dll_[fullhash]';
            chain.output.library(LIBRARY_NAME);
            const dllpath = path_1.default.resolve(outputDir, '[name].manifest.json');
            chain.plugin('dll').use(webpack_1.DllPlugin, [
                {
                    context: api.context,
                    format: true,
                    path: dllpath,
                    name: LIBRARY_NAME,
                },
            ]);
            chain.plugin('assets-plugins').use(assets_webpack_plugin_1.default, [
                {
                    path: outputDir,
                    filename: DLL_ASSETS_FILENAME,
                    prettyPrint: true,
                },
            ]);
        }
        else {
            patterns.forEach(function (pattern) {
                const outputDir = path_1.default.resolve(pattern.context || api.context, pattern.outputDir || 'dist');
                Object.keys(pattern.entries).forEach(function (entry) {
                    const manifest = path_1.default.resolve(outputDir, `${entry}.manifest.json`);
                    chain.plugin(`dll-reference-${entry}`).use(webpack_1.DllReferencePlugin, [
                        {
                            context: api.context,
                            manifest: require(manifest),
                        },
                    ]);
                });
            });
        }
    };
    apply.post = (chain) => {
        if (pluginOptions.isDll) {
            chain.entryPoints.clear();
            patterns.forEach(function (pattern) {
                const entries = pattern.entries;
                Object.entries(entries).forEach(function ([entry, value]) {
                    const entryPoint = chain.entry(entry);
                    value = Array.isArray(value) ? value : [value];
                    value.forEach(v => {
                        entryPoint.add(v);
                    });
                });
            });
            // @ts-ignore-next-line
            const pluginKeys = chain.plugins.store.keys();
            for (let key of pluginKeys) {
                if (key.startsWith('html')) {
                    chain.plugins.delete(key);
                }
            }
            chain.optimization.clear();
        }
        else {
            patterns.forEach(function (pattern) {
                const outputDir = path_1.default.resolve(pattern.context || api.context, pattern.outputDir || 'dist');
                let assetsJSON = {};
                try {
                    assetsJSON = require(path_1.default.resolve(outputDir, DLL_ASSETS_FILENAME));
                }
                catch (e) { }
                let tags = [];
                Object.entries(assetsJSON).forEach(function ([entry, value]) {
                    const paths = Object.values(value);
                    tags = tags.concat(paths);
                });
                if (tags.length > 0) {
                    chain.plugin('html-webpack-tags-plugin').use(html_webpack_tags_plugin_1.default, [
                        {
                            tags,
                            append: false,
                            usePublicPath: false,
                        },
                    ]);
                    const copyPluginPatterns = tags.map(function (value) {
                        const pattern = {
                            from: path_1.default.join(outputDir, value),
                            to: path_1.default.join(api.resolve(api.projectOptions.outputDir), value),
                        };
                        return pattern;
                    });
                    chain.plugin('assets-copy-plugin').use(copy_webpack_plugin_1.default, [
                        {
                            patterns: copyPluginPatterns,
                        },
                    ]);
                }
            });
        }
    };
    api.chainWebpack(apply);
}
exports.default = default_1;
