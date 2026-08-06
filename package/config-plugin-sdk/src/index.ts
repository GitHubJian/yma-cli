import PluginAPI, {Chain} from 'yma-config-plugin';
import {resolvePkg} from 'yma-shared-util';

export interface PluginOptions {
    name: string;
    useDefault: boolean;
    filetype: false | 'hash' | 'min';
}

export default function (api: PluginAPI, pluginOptions: Partial<PluginOptions> = {}) {
    const pkg = resolvePkg<{name: string}>(api.context) as {name: string};
    const name = pluginOptions.name || pkg.name;

    api.chainWebpack((chain: Chain) => {
        const filename = `[name]${api.isProd && api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.js`;
        const chunkFilename = `${name}-[name]${api.isProd && api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.js`;

        // 调整 emitAssets 的文件名
        chain.output.filename(filename).chunkFilename(chunkFilename).library(name).libraryTarget('umd');

        if (pluginOptions.useDefault) {
            chain.output.libraryExport('default');
        }
    });

    const apply = (chain: Chain) => {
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
