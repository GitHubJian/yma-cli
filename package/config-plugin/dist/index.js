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
exports.EntryType = exports.findEntry = exports.Chain = void 0;
const path_1 = __importDefault(require("path"));
const lodash_defaultsdeep_1 = __importDefault(require("lodash.defaultsdeep"));
const yma_config_inheriter_1 = __importDefault(require("yma-config-inheriter"));
const chain_1 = __importDefault(require("../chain"));
const plugin_1 = __importDefault(require("./plugin"));
const options_1 = require("./options");
class PluginAPI {
    constructor(context, mode = 'production', cliArgv = {}) {
        this.context = context || process.cwd();
        this.mode = mode;
        this.cliArgv = cliArgv || {};
        this.plugins = [];
        this.webpackChainFns = [];
        const customOptions = (0, yma_config_inheriter_1.default)('yma.config.js', {
            props: [
                'publicPath',
                'htmlPublicPath',
                'outputDir',
                'assetsDir',
                'filenameHashing',
                'svgPaths',
                'page',
                'css',
                'chainWebpack',
                'configureWebpack',
                'devServer',
                'transpileDependencies',
            ],
            context: this.context,
        });
        this.projectOptions = (0, lodash_defaultsdeep_1.default)(customOptions, (0, options_1.defaults)());
        this.useBuiltinPlugins();
        const plugins = this.projectOptions.plugins || [];
        plugins.forEach(plugin => {
            const { resourcePath, options } = plugin;
            this.use(new plugin_1.default(resourcePath, options));
        });
    }
    resolve(p) {
        return path_1.default.resolve(this.context, p);
    }
    get isProd() {
        return this.mode === 'production';
    }
    get isDev() {
        return this.mode === 'development';
    }
    useBuiltinPlugins() {
        const builtinPlugins = [
            './config/app',
            './config/asset',
            './config/base',
            './config/css',
            './config/dev',
            './config/prod',
        ];
        for (let builtinPlugin of builtinPlugins) {
            builtinPlugin = typeof builtinPlugin === 'string' ? [builtinPlugin] : builtinPlugin;
            const [request, options] = builtinPlugin;
            const resourcePath = path_1.default.resolve(__dirname, request);
            const plugin = new plugin_1.default(resourcePath, options);
            this.use(plugin);
        }
    }
    resolvePlugins() {
        return __awaiter(this, void 0, void 0, function* () {
            for (const plugin of this.plugins) {
                yield plugin.apply(this);
            }
        });
    }
    use(plugin) {
        this.plugins.push(plugin);
    }
    chainWebpack(fn) {
        this.webpackChainFns.push(fn);
    }
    toChainableConfig() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.resolvePlugins();
            if (this.projectOptions.chainWebpack) {
                this.webpackChainFns.push(this.projectOptions.chainWebpack);
            }
            const webpackChainPreFns = this.webpackChainFns.filter(fn => {
                const { enforce } = fn;
                return enforce === 'pre';
            });
            const webpackChainNormalFns = this.webpackChainFns.filter(fn => {
                const { enforce } = fn;
                return !enforce || (enforce !== 'post' && enforce !== 'pre');
            });
            const webpackChainPostFns = this.webpackChainFns.filter(fn => {
                const { enforce } = fn;
                return enforce === 'post';
            });
            const webpackChainFns = webpackChainPreFns.concat(webpackChainNormalFns).concat(webpackChainPostFns);
            const chain = new chain_1.default();
            for (const fn of webpackChainFns) {
                fn(chain);
            }
            return chain;
        });
    }
    toConfig() {
        return __awaiter(this, void 0, void 0, function* () {
            let chainableConfig = yield this.toChainableConfig();
            let config = chainableConfig.toConfig();
            if (this.projectOptions.configureWebpack) {
                config = this.projectOptions.configureWebpack(config) || config;
            }
            return config;
        });
    }
}
exports.default = PluginAPI;
var chain_2 = require("../chain");
Object.defineProperty(exports, "Chain", { enumerable: true, get: function () { return __importDefault(chain_2).default; } });
var find_entry_1 = require("./util/find-entry");
Object.defineProperty(exports, "findEntry", { enumerable: true, get: function () { return __importDefault(find_entry_1).default; } });
Object.defineProperty(exports, "EntryType", { enumerable: true, get: function () { return find_entry_1.EntryType; } });
