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
const path_1 = __importDefault(require("path"));
const PLUGIN_NAME = 'AssetsWebpackPlugin';
function findMapKeysByValue(map) {
    const entries = [...map.entries()];
    return searchValue => entries.filter(([, value]) => value === searchValue).map(([name]) => name);
}
function maybeArrayWrap(data) {
    return Array.isArray(data) ? data : [data];
}
class AssetsWebpackPlugin {
    constructor(options = {}) {
        this.assetNames = new Map();
        this.assets = Object.create(null);
    }
    apply(compiler) {
        this.compiler = compiler;
        compiler.hooks.thisCompilation.tap(PLUGIN_NAME, this.handleThisCompilation.bind(this));
    }
    handleThisCompilation(compilation) {
        compilation.hooks.processAssets.tapPromise({
            name: PLUGIN_NAME,
            stage: compilation.compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT,
        }, this.handleProcessAssetsReport.bind(this, compilation));
    }
    handleProcessAssetsReport(compilation) {
        return __awaiter(this, void 0, void 0, function* () {
            const stats = compilation.getStats().toJson({
                all: false,
                assets: true,
                cachedAssets: true,
                cachedModules: true,
                chunkGroups: false,
                chunkGroupChildren: false,
            });
            const { assets, hmrFiles } = this.getCompilationAssets(compilation);
            this.processStatsAssets(stats.assets);
            this.processAssetsByChunkName(stats.assetsByChunkName, hmrFiles);
            const findAssetKeys = findMapKeysByValue(this.assetNames);
            for (const asset of assets) {
                const sourceFilenames = findAssetKeys(asset.name);
                if (!sourceFilenames.length) {
                    const { sourceFilename } = asset.info;
                    const name = sourceFilename ? path_1.default.basename(sourceFilename) : asset.name;
                    sourceFilenames.push(name);
                }
                sourceFilenames.forEach(key => {
                    this.currentAsset = asset;
                    this.set(key, asset.name);
                    this.currentAsset = null;
                });
            }
            yield this.emitAssetsManifest(compilation);
        });
    }
    processAssetsByChunkName(assets, hmrFiles) {
        Object.keys(assets).forEach(chunkName => {
            maybeArrayWrap(assets[chunkName])
                .filter(filename => !hmrFiles.has(filename))
                .forEach(filename => {
                this.assetNames.set(chunkName + this.getExtension(filename), filename);
            });
        });
        return this.assetNames;
    }
    getExtension(filename) {
        if (!filename || typeof filename !== 'string') {
            return '';
        }
        filename = filename.split(/[?#]/)[0];
        return path_1.default.extname(filename);
    }
    set(key, value) {
        this.assets[key] = value;
        return this;
    }
    emitAssetsManifest(compilation) {
        return __awaiter(this, void 0, void 0, function* () {
            compilation.emitAsset('assets-manifest.json', new compilation.compiler.webpack.sources.RawSource(this.toString(), false), {
                assetsManifest: true,
                generated: true,
                generatedBy: [PLUGIN_NAME],
            });
        });
    }
    getCompilationAssets(compilation) {
        const hmrFiles = new Set();
        const assets = compilation.getAssets().filter(asset => {
            if (asset.info.hotModuleReplacement) {
                hmrFiles.add(asset.name);
                return false;
            }
            return !asset.info.assetsManifest;
        });
        return {
            assets,
            hmrFiles,
        };
    }
    processStatsAssets(assets) {
        assets.forEach(asset => {
            if (asset.name && asset.info.sourceFilename) {
                this.assetNames.set(path_1.default.join(path_1.default.dirname(asset.name), path_1.default.basename(asset.info.sourceFilename)), asset.name);
            }
        });
    }
    toString() {
        return JSON.stringify(this, null, 2) || '{}';
    }
    toJSON() {
        return this.assets;
    }
}
exports.default = AssetsWebpackPlugin;
