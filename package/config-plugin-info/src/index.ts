import PluginAPI, {Chain} from 'yma-config-plugin';
import InfoWebpackPlugin, {PluginOptions} from './info-webpack-plugin';

export default function (api: PluginAPI, pluginOptions: PluginOptions = {}) {
    api.chainWebpack((chain: Chain) => {
        if (api.isProd) {
            chain
                .plugin('info-webpack')
                .use(InfoWebpackPlugin, [pluginOptions]);
        }
    });
}
