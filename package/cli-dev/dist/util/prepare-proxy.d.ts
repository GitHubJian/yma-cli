import DevServer from 'webpack-dev-server';
export default function prepareProxy(proxy: undefined | DevServer.ProxyConfigArray | DevServer.ProxyConfigMap | DevServer.ProxyConfigArrayItem, appPublicFolder: string): undefined | Record<string, unknown> | Array<Record<string, unknown>>;
