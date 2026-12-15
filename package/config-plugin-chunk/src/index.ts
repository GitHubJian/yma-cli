import PluginAPI, {Chain} from 'yma-config-plugin';

export interface Options {
    forceEnabled?: boolean;
    autarkies: string[];
}

export default function (api: PluginAPI, options: Partial<Options> = {}) {
    api.chainWebpack((chain: Chain) => {
        if (options.forceEnabled === true || api.isProd) {
            const splitChunksOptions = {
                chunks: 'all',
                minSize: 20 * 1024,
                minRemainingSize: 0,
                minChunks: 1,
                maxAsyncRequests: 30,
                maxInitialRequests: 30,
                enforceSizeThreshold: 50 * 1024,
                cacheGroups: {
                    // chunk-framework：vue、vue-router、vuex、pinia、@vue/* 单独成包。这些库很少跟着业务改，可以长期缓存
                    chunkFramework: {
                        name: 'chunk-framework',
                        test: /[\\/]node_modules[\\/](vue|vue-router|vuex|pinia|vue-demi|@vue)[\\/]/,
                        priority: 40,
                        reuseExistingChunk: true,
                        enforce: true,
                    },
                    // lib-*：node_modules 里超过 100KB 的包按包名拆开，例如 lib-echarts。某个大库升级时，不会把其它依赖的缓存一起打掉
                    chunkLib: {
                        test: function (module) {
                            const resource = module.context || module.resource || '';
                            if (!/[\\/]node_modules[\\/]/.test(resource)) {
                                return false;
                            }

                            const size =
                                typeof module.size === 'function' ? module.size(module.type || 'javascript') : 0;
                            return size > 100 * 1024;
                        },
                        name: function (module) {
                            const resource = module.context || module.resource || '';
                            const inner = resource.split(/[\\/]node_modules[\\/]/).pop() || '';
                            const segments = inner.split(/[\\/]/).filter(Boolean);
                            let packageName = segments[0] || 'vendor';

                            if (packageName.startsWith('@') && segments[1]) {
                                packageName = packageName.slice(1) + '-' + segments[1];
                            }

                            return 'chunklib-' + packageName;
                        },
                        priority: 30,
                        minChunks: 1,
                        reuseExistingChunk: true,
                    },
                    // 其余 node_modules 收成一个 chunk-vendors。不设 name 时 Webpack 5 会按引用组合拆成匿名包，文件名变成 [id].js
                    chunkVendor: {
                        name: 'chunk-vendor',
                        test: /[\\/]node_modules[\\/]/,
                        priority: -10,
                        reuseExistingChunk: true,
                    },
                    // 至少被两个 chunk 用到的业务代码收成一个 chunk-common
                    chunkCommon: {
                        name: 'chunk-common',
                        minChunks: 2,
                        priority: -20,
                        reuseExistingChunk: true,
                    },
                },
            };

            chain.optimization.splitChunks(splitChunksOptions);
        }
    });
}
