"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const yma_shared_util_1 = require("yma-shared-util");
function default_1(api, pluginOptions = {}) {
    const pkg = (0, yma_shared_util_1.resolvePkg)(api.context);
    const name = pluginOptions.name || pkg.name;
    api.chainWebpack((chain) => {
        const filename = `[name]${api.isProd && api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.js`;
        const chunkFilename = `${name}-[name]${api.isProd && api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.js`;
        // 调整 emitAssets 的文件名
        chain.output.filename(filename).chunkFilename(chunkFilename).library(name).libraryTarget('umd');
        if (pluginOptions.useDefault) {
            chain.output.libraryExport('default');
        }
    });
    const apply = (chain) => {
        // @ts-expect-error
        const pluginKeys = chain.plugins.store.keys();
        for (let key of pluginKeys) {
            if (key.startsWith('html')) {
                chain.plugins.delete(key);
            }
        }
        // 异步加载
        const splitChunksOptions = chain.optimization.get('splitChunks');
        if (splitChunksOptions) {
            splitChunksOptions.chunks = 'async';
            chain.optimization.splitChunks(splitChunksOptions);
        }
    };
    apply.enforce = 'post';
    // @ts-expect-error
    api.chainWebpack(apply);
}
exports.default = default_1;
