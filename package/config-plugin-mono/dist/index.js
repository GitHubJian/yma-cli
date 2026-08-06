"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveMonoDependencies = void 0;
const path_1 = __importDefault(require("path"));
const webpack_1 = require("webpack");
const lodash_uniqby_1 = __importDefault(require("lodash.uniqby"));
const assets_webpack_plugin_1 = __importDefault(require("assets-webpack-plugin"));
const yma_shared_util_1 = require("yma-shared-util");
function resolveMonoDependencies(context) {
    const pkg = (0, yma_shared_util_1.resolvePkg)(context);
    const { monoDependencies } = pkg;
    let alias = [];
    Object.entries(monoDependencies || {}).forEach(function ([key, value]) {
        const dependencyContext = path_1.default.resolve(context, value);
        alias = alias.concat([[key, dependencyContext]]);
        const dependencyAlias = resolveMonoDependencies(dependencyContext);
        alias = alias.concat(dependencyAlias);
    });
    const result = (0, lodash_uniqby_1.default)(alias, function (item) {
        return item[0];
    });
    return result;
}
exports.resolveMonoDependencies = resolveMonoDependencies;
function resolveMonoManifest(dependenciesContext) {
    const patternMap = new Map();
    for (const context of dependenciesContext) {
        const ymaConfigPath = path_1.default.resolve(context, 'yma.config.js');
        const ymaConfig = require(ymaConfigPath);
        const enties = Object.keys(ymaConfig.page);
        const outputDir = path_1.default.resolve(context, ymaConfig.outputDir || 'dist');
        enties.forEach(function (entry) {
            const manifest = path_1.default.resolve(outputDir, `${entry}.manifest.json`);
            if (patternMap.has(entry)) {
                const cachePattern = patternMap.get(entry);
                (0, yma_shared_util_1.error)(`存在重复 Entry(${entry}) at contexts\nlocation at:\n${cachePattern.context}\n${context})`, '[Config Plugin Mono]');
                (0, yma_shared_util_1.exit)(0);
            }
            patternMap.set(entry, {
                entry: entry,
                context: context,
                manifest: manifest,
            });
        });
    }
    return patternMap;
}
function getAssetPath(filePath, assetsDir) {
    return assetsDir ? path_1.default.posix.join(assetsDir, filePath) : filePath;
}
const DLL_ASSETS_FILENAME = 'dll-assets-manifest.json';
function default_1(api, options = {}) {
    return __awaiter(this, void 0, void 0, function* () {
        const pkg = (0, yma_shared_util_1.resolvePkg)(api.context);
        const isMono = options.common || pkg.monoCommon;
        if (isMono) {
            api.chainWebpack((chain) => {
                const outputDir = api.projectOptions.outputDir || api.resolve('dist');
                const outputFilename = getAssetPath(`js/[name]-dll${api.isProd && api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.js`, api.projectOptions.assetsDir);
                chain.output.filename(outputFilename);
                chain.output.delete('chunkFilename');
                const LIBRARY_NAME = '[name]_dll_[fullhash]';
                chain.output.library(LIBRARY_NAME);
                const manifestPath = path_1.default.resolve(outputDir, '[name].manifest.json');
                chain.plugin('dll').use(webpack_1.DllPlugin, [
                    {
                        context: api.context,
                        format: true,
                        path: manifestPath,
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
            });
            const apply = (chain) => {
                // @ts-expect-error
                const pluginKeys = chain.plugins.store.keys();
                for (let key of pluginKeys) {
                    if (key.startsWith('html')) {
                        chain.plugins.delete(key);
                    }
                }
            };
            apply.enforce = 'post';
            api.chainWebpack(apply);
        }
        else {
            const monoDependenciesAlias = resolveMonoDependencies(api.context);
            const monoDependenciesContext = monoDependenciesAlias.map(function ([key, value]) {
                return value;
            });
            const patternMap = resolveMonoManifest(monoDependenciesContext);
            api.chainWebpack((chain) => {
                // monoDependenciesAlias.forEach(([key, value]) => {
                //     chain.resolveLoader.modules.add(
                //         path.resolve(value, 'node_modules')
                //     );
                //     chain.resolve.alias.set(key, value);
                // });
                if (api.isProd) {
                    patternMap.forEach(function (pattern) {
                        chain.plugin(`dll-reference-${pattern.entry}`).use(webpack_1.DllReferencePlugin, [
                            {
                                context: pattern.context,
                                manifest: pattern.manifest,
                            },
                        ]);
                    });
                }
            });
        }
    });
}
exports.default = default_1;
