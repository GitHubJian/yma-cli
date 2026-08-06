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
const url_1 = __importDefault(require("url"));
const webpack_1 = __importDefault(require("webpack"));
const webpack_dev_server_1 = __importDefault(require("webpack-dev-server"));
const portfinder_1 = __importDefault(require("portfinder"));
const yma_shared_util_1 = require("yma-shared-util");
const yma_devserver_mock_1 = __importDefault(require("yma-devserver-mock"));
const prepare_url_1 = __importDefault(require("./util/prepare-url"));
const is_absolute_url_1 = __importDefault(require("./util/is-absolute-url"));
const prepare_proxy_1 = __importDefault(require("./util/prepare-proxy"));
const defaults = {
    host: '0.0.0.0',
    port: 8421,
};
function addDevClientToEntry(config, devClient) {
    const { entry } = config;
    if (typeof entry === 'object' && !Array.isArray(entry)) {
        Object.keys(entry).forEach(key => {
            entry[key] = devClient.concat(entry[key]);
        });
    }
    else {
        config.entry = devClient.concat(entry);
    }
}
function genHistoryApiFallbackRewrites(baseUrl, pages = {}) {
    const multiPageRewrites = Object.keys(pages)
        .sort((a, b) => b.length - a.length)
        .map(name => ({
        from: new RegExp(`^/${name}`),
        to: path_1.default.posix.join(baseUrl, pages[name].filename || `${name}.html`),
    }));
    return [
        ...multiPageRewrites,
        {
            from: /./,
            to: path_1.default.posix.join(baseUrl, 'index.html'),
        },
    ];
}
function dev(args, api) {
    return __awaiter(this, void 0, void 0, function* () {
        // TODO devServer target 如果为空，则与本地服务一致
        (0, yma_shared_util_1.info)('Starting development server...');
        const options = api.projectOptions;
        const webpackConfig = yield api.toConfig();
        const devServerOptions = Object.assign(webpackConfig.devServer || {}, options.devServer || {});
        // TODO https
        const protocol = 'http';
        const host = process.env.HOST || devServerOptions.host || defaults.host;
        portfinder_1.default.basePort = +(process.env.PORT || devServerOptions.port || defaults.port);
        const port = yield portfinder_1.default.getPortPromise();
        const urls = (0, prepare_url_1.default)(protocol, host, port, (0, is_absolute_url_1.default)(options.publicPath) ? '/' : options.publicPath);
        const localUrlForBrowser = urls.localUrlForBrowser;
        const proxySettings = (0, prepare_proxy_1.default)(devServerOptions.proxy, api.resolve('public'));
        const sockPath = '/sockjs-node';
        const sockjsUrl = '?' +
            url_1.default.format({
                protocol,
                port,
                hostname: urls.lanUrlForConfig || 'localhost',
            }) +
            `&sockPath=${sockPath}`;
        const devClients = [
            // dev server client
            require.resolve('webpack-dev-server/client') + sockjsUrl,
            // hmr client
            require.resolve('webpack/hot/dev-server'),
        ];
        // inject dev/hot client
        addDevClientToEntry(webpackConfig, devClients);
        // create compiler
        const compiler = (0, webpack_1.default)(webpackConfig);
        // create mock middleware
        let setupMiddlewares = (0, yma_devserver_mock_1.default)(api.resolve('mock'));
        // create server
        const devServerConfig = Object.assign({
            historyApiFallback: {
                disableDotRule: true,
                rewrites: genHistoryApiFallbackRewrites(options.publicPath, options.page),
            },
            // hot: true,
            compress: false,
            open: false,
            allowedHosts: 'all',
            client: {
                logging: 'info',
                overlay: {
                    errors: true,
                    warnings: false,
                },
            },
            port,
            setupMiddlewares: setupMiddlewares,
        }, devServerOptions, {
            proxy: proxySettings,
        });
        const server = new webpack_dev_server_1.default(devServerConfig, compiler);
        return new Promise((resolve, reject) => {
            let isFirstCompile = true;
            compiler.hooks.done.tap('cli dev', stats => {
                if (stats.hasErrors()) {
                    return;
                }
                const networkUrl = urls.lanUrlForTerminal;
                console.log();
                console.log('  App running at:');
                console.log(`  - Local:   ${yma_shared_util_1.chalk.cyan(urls.localUrlForTerminal)}`);
                console.log(`  - Network: ${yma_shared_util_1.chalk.cyan(networkUrl)}`);
                if (isFirstCompile) {
                    isFirstCompile = false;
                    // resolve returned Promise
                    resolve({
                        server,
                        url: localUrlForBrowser,
                    });
                }
            });
            server.start().catch(err => {
                reject(err);
            });
        });
    });
}
exports.default = dev;
