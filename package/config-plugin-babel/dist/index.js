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
const yma_shared_util_1 = require("yma-shared-util");
function getDepPathRegex(dependencies) {
    const deps = dependencies.map(dep => {
        if (typeof dep === 'string') {
            const depPath = path_1.default.join('node_modules', dep, '/');
            return yma_shared_util_1.isWindows ? depPath.replace(/\\/g, '\\\\') : depPath;
        }
        else if (dep instanceof RegExp) {
            return dep.source;
        }
        throw new Error('transpileDependencies only accepts an array of string or regular expressions');
    });
    return deps.length ? new RegExp(deps.join('|')) : null;
}
function getAssetPath(filePath, assetsDir) {
    return assetsDir ? path_1.default.posix.join(assetsDir, filePath) : filePath;
}
function default_1(api) {
    return __awaiter(this, void 0, void 0, function* () {
        api.chainWebpack((chain) => {
            let babelrc;
            try {
                // TODO others https://www.babeljs.cn/docs/config-files
                babelrc = require.resolve(api.resolve('babel.config.js'));
            }
            catch (error) {
                babelrc = require.resolve(path_1.default.resolve(__dirname, '../public/babel.config.js'));
            }
            const filename = getAssetPath(`js/[name]${api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.js`, api.projectOptions.assetsDir);
            // 处理 .worker.js
            chain.module
                .rule('wjs')
                .test(/\.worker\.m?js$/)
                .use('worker-loader')
                .loader(require.resolve('worker-loader'))
                .options({
                filename: filename, // 自定义输出文件名
            });
            const jsRule = chain.module
                .rule('js')
                .test(/\.m?js$/)
                .exclude.add(filepath => {
                const SHOULD_SKIP = true;
                const SHOULD_TRANSPILE = false;
                if (!filepath) {
                    return SHOULD_SKIP;
                }
                if (/\.vue\.jsx?$/.test(filepath)) {
                    return SHOULD_TRANSPILE;
                }
                if (getDepPathRegex(['@babel/runtime']).test(filepath)) {
                    return SHOULD_SKIP;
                }
                const transpileDependencies = api.projectOptions.transpileDependencies;
                if (transpileDependencies === true) {
                    const NON_TRANSPILABLE_DEPS = [
                        'core-js',
                        'webpack',
                        'webpack-4',
                        'css-loader',
                        'mini-css-extract-plugin',
                        'promise-polyfill',
                        'html-webpack-plugin',
                        'whatwg-fetch',
                    ];
                    const nonTranspilableDepsRegex = getDepPathRegex(NON_TRANSPILABLE_DEPS);
                    return nonTranspilableDepsRegex.test(filepath) ? SHOULD_SKIP : SHOULD_TRANSPILE;
                }
                if (Array.isArray(transpileDependencies)) {
                    const transpileDepRegex = getDepPathRegex(transpileDependencies);
                    if (transpileDepRegex && transpileDepRegex.test(filepath)) {
                        return SHOULD_TRANSPILE;
                    }
                }
                if (filepath.includes(path_1.default.join('node_modules', 'yma'))) {
                    return SHOULD_TRANSPILE;
                }
                return filepath.includes('node_modules') ? SHOULD_SKIP : SHOULD_TRANSPILE;
            })
                .end();
            jsRule.use('require-context-loader').loader(require.resolve('yma-babel-require-context-loader')).options({});
            jsRule.use('babel-loader').loader(require.resolve('babel-loader')).options({
                cacheCompression: false,
                configFile: babelrc,
            });
        });
    });
}
exports.default = default_1;
