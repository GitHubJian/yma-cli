import WebpackDevServer from 'webpack-dev-server';
import WebpackAPI from 'yma-config-plugin';
export default function dev(args: {}, api: WebpackAPI): Promise<{
    server: WebpackDevServer;
    url: string;
}>;
