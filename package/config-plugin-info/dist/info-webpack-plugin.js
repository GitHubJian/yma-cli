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
const execa_1 = __importDefault(require("execa"));
const PLUGIN_NAME = 'InfoWebpackPlugin';
function runGit(cwd, args) {
    return __awaiter(this, void 0, void 0, function* () {
        const { stdout } = yield (0, execa_1.default)('git', args, { cwd });
        return stdout.trim();
    });
}
function getGitInfo(cwd) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const [branch, commitId, commitTime] = yield Promise.all([
                runGit(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']),
                runGit(cwd, ['rev-parse', 'HEAD']),
                runGit(cwd, ['log', '-1', '--format=%ci', 'HEAD']),
            ]);
            return { branch, commitId, commitTime };
        }
        catch (err) {
            return {
                branch: '',
                commitId: '',
                commitTime: '',
            };
        }
    });
}
class InfoWebpackPlugin {
    constructor(options = {}) {
        this.filename = '__info_webpack__.json';
        this.options = options || {};
    }
    apply(compiler) {
        compiler.hooks.thisCompilation.tap(PLUGIN_NAME, this.handleThisCompilation.bind(this));
    }
    handleThisCompilation(compilation) {
        compilation.hooks.processAssets.tapPromise({
            name: PLUGIN_NAME,
            stage: compilation.compiler.webpack.Compilation
                .PROCESS_ASSETS_STAGE_REPORT,
        }, this.handleProcessAssetsReport.bind(this, compilation));
    }
    handleProcessAssetsReport(compilation) {
        return __awaiter(this, void 0, void 0, function* () {
            const cwd = compilation.compiler.context;
            const gitInfo = yield getGitInfo(cwd);
            const version = process.env.YMA_RELEASE_VERSION || '0.0.0';
            const metadata = Object.assign(Object.assign({ version }, gitInfo), this.options);
            compilation.emitAsset(this.filename, new compilation.compiler.webpack.sources.RawSource(JSON.stringify(metadata, null, 2) || '{}', false), {
                assetsManifest: true,
                generated: true,
                generatedBy: [PLUGIN_NAME],
            });
        });
    }
}
exports.default = InfoWebpackPlugin;
