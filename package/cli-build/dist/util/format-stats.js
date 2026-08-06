"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const yma_shared_util_1 = require("yma-shared-util");
const cliui_1 = __importDefault(require("cliui"));
const ui = (0, cliui_1.default)({ width: 80 });
function formatStats(stats, dir) {
    const json = stats.toJson({
        hash: false,
        modules: false,
        chunks: false,
    });
    let assets = json.assets
        ? json.assets
        : json.children.reduce((acc, child) => acc.concat(child.assets), []);
    const seenNames = new Map();
    const isJS = val => val.endsWith('.js');
    const isCSS = val => val.endsWith('.css');
    const isMinJS = val => val.endsWith('.min.js');
    assets = assets
        .map(a => {
        a.name = a.name.split('?')[0];
        return a;
    })
        .filter(a => {
        if (seenNames.has(a.name)) {
            return false;
        }
        seenNames.set(a.name, true);
        return isJS(a.name) || isCSS(a.name);
    })
        .sort((a, b) => {
        if (isJS(a.name) && isCSS(b.name)) {
            return -1;
        }
        if (isCSS(a.name) && isJS(b.name)) {
            return 1;
        }
        if (isMinJS(a.name) && !isMinJS(b.name)) {
            return -1;
        }
        if (!isMinJS(a.name) && isMinJS(b.name)) {
            return 1;
        }
        return b.size - a.size;
    });
    function formatSize(size) {
        return (size / 1024).toFixed(2) + ' KiB';
    }
    function makeRow(a, b) {
        return `  ${a}\t    ${b}`;
    }
    ui.div(makeRow(yma_shared_util_1.chalk.cyan.bold('File'), yma_shared_util_1.chalk.cyan.bold('Size')) +
        '\n\n' +
        assets
            .map(asset => makeRow(asset.name.endsWith('js')
            ? yma_shared_util_1.chalk.green(path_1.default.join(dir, asset.name))
            : yma_shared_util_1.chalk.blue(path_1.default.join(dir, asset.name)), formatSize(asset.size)))
            .join('\n'));
    return `${ui.toString()}\n\n  ${yma_shared_util_1.chalk.gray('Images and other types of assets omitted.')}\n`;
}
exports.default = formatStats;
