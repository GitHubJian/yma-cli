"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const url_1 = __importDefault(require("url"));
const address_1 = __importDefault(require("address"));
const default_gateway_1 = __importDefault(require("default-gateway"));
const yma_shared_util_1 = require("yma-shared-util");
function default_1(protocol, host, port, pathname = '/') {
    const formatUrl = hostname => url_1.default.format({
        protocol,
        hostname,
        port,
        pathname,
    });
    const prettyPrintUrl = hostname => url_1.default.format({
        protocol,
        hostname,
        port: yma_shared_util_1.chalk.bold(String(port)),
        pathname,
    });
    const isUnspecifiedHost = host === '0.0.0.0' || host === '::';
    let prettyHost;
    let lanUrlForConfig;
    let lanUrlForTerminal = yma_shared_util_1.chalk.gray('unavailable');
    if (isUnspecifiedHost) {
        prettyHost = 'localhost';
        try {
            const result = default_gateway_1.default.v4.sync();
            lanUrlForConfig = address_1.default.ip(result && result.interface);
            if (lanUrlForConfig) {
                if (/^10[.]|^172[.](1[6-9]|2[0-9]|3[0-1])[.]|^192[.]168[.]/.test(lanUrlForConfig)) {
                    lanUrlForTerminal = prettyPrintUrl(lanUrlForConfig);
                }
                else {
                    lanUrlForConfig = undefined;
                }
            }
        }
        catch (e) {
            // ignored
        }
    }
    else {
        prettyHost = host;
        lanUrlForConfig = host;
        lanUrlForTerminal = prettyPrintUrl(lanUrlForConfig);
    }
    const localUrlForTerminal = prettyPrintUrl(prettyHost);
    const localUrlForBrowser = formatUrl(prettyHost);
    return {
        lanUrlForConfig,
        lanUrlForTerminal,
        localUrlForTerminal,
        localUrlForBrowser,
    };
}
exports.default = default_1;
