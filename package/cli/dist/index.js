"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const yargs_1 = __importDefault(require("yargs"));
const execa_1 = __importDefault(require("execa"));
const glob_1 = __importDefault(require("glob"));
const yma_cli_dev_1 = __importDefault(require("yma-cli-dev"));
const yma_cli_build_1 = __importDefault(require("yma-cli-build"));
const prefix = 'yma-cli';
function isWindows() {
    return process.platform === 'win32';
}
function findGlobalPlugins(ignores) {
    const { stdout } = execa_1.default.sync('npm', ['config', 'get', 'prefix'], {
        cwd: os_1.default.homedir(),
    });
    const globalDir = isWindows() ? path_1.default.resolve(stdout, 'node_modules') : path_1.default.resolve(stdout, 'lib', 'node_modules');
    const currentDir = path_1.default.resolve(process.cwd(), 'node_modules');
    const nodeModulesDir = [currentDir, globalDir];
    const list = nodeModulesDir
        .map(function (dir) {
        const pattern = dir + path_1.default.sep + `${prefix}-*`;
        const currentList = glob_1.default.sync(pattern);
        return currentList;
    })
        .reduce(function (prev, cur) {
        prev.push(...cur);
        return prev;
    }, []);
    const installedModules = list.filter(function (p) {
        // 忽略重复安装项
        const pPairs = p.split('/');
        const foldername = pPairs.pop() || '';
        const id = foldername.replace(`${prefix}-`, '');
        return !ignores.includes(id);
    });
    return Array.from(new Set(installedModules)).map(function (p) {
        return require(p);
    });
}
function default_1(argv) {
    const globalOptions = {};
    let cli = (0, yargs_1.default)(argv, process.cwd())
        .options(globalOptions)
        .usage('Usage: $0 <command> [options]')
        .demandCommand(1, 'A command is required. Pass --help to see all available commands and options.')
        .recommendCommands()
        .strict()
        .fail((msg, err) => {
        const actual = err || new Error(msg);
        yargs_1.default.exit(actual.exitCode > 0 ? actual.exitCode : 1, actual);
    })
        .alias('h', 'help')
        .alias('v', 'version')
        .wrap(yargs_1.default.terminalWidth())
        .epilogue('For more information, find our manual at ');
    const customPlugins = findGlobalPlugins(['dev', 'build']);
    const buildinPlugins = [yma_cli_dev_1.default, yma_cli_build_1.default];
    const allPlugins = buildinPlugins.concat(customPlugins);
    allPlugins.forEach(plugin => {
        cli = cli.command(plugin);
    });
    return cli.parse(argv);
}
exports.default = default_1;
