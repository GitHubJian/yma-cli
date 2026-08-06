"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const get_asset_path_1 = __importDefault(require("../util/get-asset-path"));
const isTiled = process.env.YMA_OUTPUT_TILED == 'true';
function default_1(api) {
    api.chainWebpack((chain) => {
        const inlineLimit = 4096;
        const genAssetSubPath = (dir) => {
            if (isTiled) {
                return `[name]${api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.[ext]`;
            }
            return (0, get_asset_path_1.default)(`${dir}/[name]${api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.[ext]`, api.projectOptions.assetsDir);
        };
        const genUrlLoaderOption = (dir, limit = inlineLimit) => {
            return {
                url: false,
                import: false,
                modules: false,
                sourceMap: false,
                limit: limit,
                esModule: false,
                fallback: {
                    loader: require.resolve('file-loader'),
                    options: {
                        name: genAssetSubPath(dir),
                        esModule: false,
                    },
                },
            };
        };
        chain.module
            .rule('images')
            .test(/\.(png|jpe?g|gif|webp)(\?.*)?$/)
            .exclude.add(filepath => {
            if (!filepath) {
                return true;
            }
            if (/\.unpack\.(png|jpe?g|gif|webp)$/.test(filepath)) {
                return true;
            }
            return false;
        })
            .end()
            .type('javascript/auto')
            .use('url-loader')
            .loader(require.resolve('url-loader'))
            .options(genUrlLoaderOption('img'));
        chain.module
            .rule('unpack-images')
            .test(/\.unpack\.(png|jpe?g|gif|webp)$/)
            .type('javascript/auto')
            .use('url-loader')
            .loader(require.resolve('url-loader'))
            .options(genUrlLoaderOption('img', 1));
        let customSvgPaths = [];
        if (api.projectOptions.svgPaths && Array.isArray(api.projectOptions.svgPaths)) {
            customSvgPaths = api.projectOptions.svgPaths.map(p => {
                return api.resolve(p);
            });
        }
        chain.module
            .rule('svg')
            .test(/\.svg$/)
            .type('javascript/auto')
            .use('svg-sprite-loader')
            .loader(require.resolve('svg-sprite-loader'))
            .options({
            symbolId: '[name]',
            include: [api.resolve('src/asset/svg')].concat(customSvgPaths),
            extract: false,
        });
        chain.module
            .rule('media')
            .test(/\.(mp4|webm|ogg|mp3|wav|flac|aac)(\?.*)?$/)
            .type('javascript/auto')
            .use('url-loader')
            .loader(require.resolve('url-loader'))
            .options(genUrlLoaderOption('media'));
        chain.module
            .rule('fonts')
            .test(/\.(woff2?|eot|ttf|otf)(\?.*)?$/i)
            .type('javascript/auto')
            .use('url-loader')
            .loader(require.resolve('url-loader'))
            .options(genUrlLoaderOption('fonts'));
    });
}
exports.default = default_1;
