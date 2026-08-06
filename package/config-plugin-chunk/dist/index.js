"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const yma_config_plugin_1 = require("yma-config-plugin");
const yma_shared_util_1 = require("yma-shared-util");
const MAX_GROUP_LENGTH = 3;
function createChunks(context, libs) {
    const chunks = {};
    Object.keys(libs).forEach(function (name) {
        const libPath = libs[name];
        const chunkDirname = path_1.default.dirname(path_1.default.resolve(context, libPath));
        // TODO name 唯一性
        chunks[name] = {
            name: name,
            test: function (module) {
                var _a;
                return (_a = module === null || module === void 0 ? void 0 : module.resource) === null || _a === void 0 ? void 0 : _a.includes(chunkDirname);
            },
            reuseExistingChunk: true,
            minChunks: 1,
            priority: 10,
        };
    });
    return chunks;
}
function default_1(api, options = {}) {
    api.chainWebpack((chain) => {
        if (options.forceEnabled === true || api.isProd) {
            const libs = (0, yma_config_plugin_1.findEntry)(api.context, yma_config_plugin_1.EntryType.LIB);
            if (Object.keys(libs).length > MAX_GROUP_LENGTH) {
                (0, yma_shared_util_1.error)(`lib 最多只能存在 ${MAX_GROUP_LENGTH}`, '[Plugin Chunk]');
            }
            const cacheGroups = createChunks(api.context, libs);
            const autarkies = options.autarkies || [];
            const vendorsOptions = {
                exclude: [api.resolve('./src/lib'), ...autarkies],
                include: ['node_modules'], // 引入
            };
            const autarkiesOptions = {
                exclude: [],
                include: autarkies,
            };
            let splitChunksOptions = {
                minSize: 1,
                maxAsyncRequests: 4,
                maxInitialRequests: 4,
                chunks: 'all',
                cacheGroups: Object.assign({ vendors: {
                        name: 'vendors',
                        test: function (module) {
                            return (vendorsOptions.exclude.every(function (v) {
                                var _a;
                                return ((_a = module === null || module === void 0 ? void 0 : module.resource) === null || _a === void 0 ? void 0 : _a.indexOf(v)) === -1;
                            }) &&
                                vendorsOptions.include.some(function (v) {
                                    var _a;
                                    return ((_a = module === null || module === void 0 ? void 0 : module.resource) === null || _a === void 0 ? void 0 : _a.indexOf(v)) > -1;
                                }));
                        },
                        priority: 10,
                        minChunks: 1,
                        reuseExistingChunk: true,
                    }, autarkies: {
                        name: 'autarkies',
                        test: function (module) {
                            return (autarkiesOptions.exclude.every(function (v) {
                                var _a;
                                return ((_a = module === null || module === void 0 ? void 0 : module.resource) === null || _a === void 0 ? void 0 : _a.indexOf(v)) === -1;
                            }) &&
                                autarkiesOptions.include.some(function (v) {
                                    var _a;
                                    return ((_a = module === null || module === void 0 ? void 0 : module.resource) === null || _a === void 0 ? void 0 : _a.indexOf(v)) > -1;
                                }));
                        },
                        priority: 10,
                        minChunks: 1,
                        reuseExistingChunk: true,
                    } }, cacheGroups),
            };
            chain.optimization.splitChunks(splitChunksOptions);
        }
    });
}
exports.default = default_1;
