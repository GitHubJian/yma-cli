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
const fs_extra_1 = __importDefault(require("fs-extra"));
const webpack_1 = __importDefault(require("webpack"));
const webpack_bundle_analyzer_1 = require("webpack-bundle-analyzer");
const yma_shared_util_1 = require("yma-shared-util");
const format_stats_1 = __importDefault(require("./util/format-stats"));
const modifyConfig = (config, fn) => {
    if (Array.isArray(config)) {
        config.forEach(c => fn(c));
    }
    else {
        fn(config);
    }
};
function build(options, api) {
    return __awaiter(this, void 0, void 0, function* () {
        (0, yma_shared_util_1.log)();
        const pkg = (0, yma_shared_util_1.resolvePkg)(api.context);
        const releaseVersion = options.version || pkg.version || '0.0.0';
        process.env.YMA_RELEASE_VERSION = releaseVersion;
        (0, yma_shared_util_1.log)(`process.env.YMA_RELEASE_VERSION = ${releaseVersion}`, 'BUILD');
        const webpackConfig = yield api.toConfig();
        const projectOptions = api.projectOptions;
        const targetDir = api.resolve(projectOptions.outputDir);
        if (options.report) {
            modifyConfig(webpackConfig, config => {
                const bundleName = config.output.filename.replace(/\.js$/, '-');
                config.plugins.push(new webpack_bundle_analyzer_1.BundleAnalyzerPlugin({
                    logLevel: 'warn',
                    openAnalyzer: false,
                    analyzerMode: options.report ? 'static' : 'disabled',
                    reportFilename: `${bundleName}report.html`,
                    statsFilename: `${bundleName}report.json`,
                    generateStatsFile: !!options['report-json'],
                }));
            });
        }
        yield fs_extra_1.default.emptyDirSync(targetDir);
        (0, yma_shared_util_1.logWithSpinner)('Building App for production...');
        return new Promise((resolve, reject) => {
            (0, webpack_1.default)(webpackConfig, (err, stats) => {
                (0, yma_shared_util_1.stopSpinner)(false);
                if (err) {
                    return reject(err);
                }
                if (stats.hasErrors()) {
                    return reject(new Error('Build failed with errors.'));
                }
                const targetDirShort = path_1.default.relative(api.context, targetDir);
                (0, yma_shared_util_1.log)((0, format_stats_1.default)(stats, targetDirShort));
                const cost = stats.endTime - stats.startTime;
                (0, yma_shared_util_1.done)(`Cost ${yma_shared_util_1.chalk.red(cost + ' ms')} Build complete. The ${yma_shared_util_1.chalk.cyan(targetDirShort)} directory is ready to be deployed.`);
                resolve(void 0);
            });
        });
    });
}
exports.default = build;
