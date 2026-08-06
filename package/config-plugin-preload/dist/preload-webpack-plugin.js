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
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const PLUGIN_NAME = 'PreloadWebpackPlugin';
class PreloadWebpackPlugin {
    constructor(options = {}) { }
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
            yield this.emitAsset(compilation);
        });
    }
    emitAsset(compilation) {
        return __awaiter(this, void 0, void 0, function* () {
            const content = fs_1.default.readFileSync(path_1.default.resolve(__dirname, '../public/preload.js'), 'utf-8');
            compilation.emitAsset('preload.js', new compilation.compiler.webpack.sources.RawSource(content, false), {
                assetsManifest: true,
                generated: true,
                generatedBy: [PLUGIN_NAME],
            });
        });
    }
}
exports.default = PreloadWebpackPlugin;
