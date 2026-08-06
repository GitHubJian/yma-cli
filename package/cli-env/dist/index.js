"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const process_1 = require("process");
const semver_1 = __importDefault(require("semver"));
const yma_shared_util_1 = require("yma-shared-util");
function getPkg(projectPath) {
    const packagePath = path_1.default.join(projectPath, 'package.json');
    let packageJson;
    try {
        packageJson = fs_1.default.readFileSync(packagePath, 'utf-8');
    }
    catch (err) {
        throw new Error(`The package.json file at '${packagePath}' does not exist`);
    }
    try {
        packageJson = JSON.parse(packageJson);
    }
    catch (err) {
        throw new Error('The package.json is malformed');
    }
    return packageJson;
}
module.exports = {
    command: 'env',
    describe: '根据 Package.json 中 Engine 调整环境',
    builder: function builder(yargs) {
        yargs.options('default', {
            type: 'boolean',
            description: '将 node 设置为 default',
        });
        return yargs;
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const cwd = process.cwd();
                const pkg = getPkg(cwd);
                const engines = pkg.engines;
                if (!engines) {
                    (0, yma_shared_util_1.error)(`未找到 Package.json at \n${cwd}`, 'ENV');
                }
                const wanted = engines.node;
                if (!semver_1.default.satisfies(process.version, wanted)) {
                    (0, yma_shared_util_1.info)(`Upgrade node@${process.version} -> ${wanted}`, 'ENV');
                    (0, process_1.exit)();
                }
                else {
                    (0, yma_shared_util_1.log)('Node 版本符合要求，愉快的 Coding 吧。', 'ENV');
                }
                // res = await execa('nvm', ['use', wanted]);
                // if (res.stdout.startsWith('N/A')) {
                //     await execa('nvm', ['install', wanted]);
                // }
                // if (argv.default) {
                //     res = await execa('nvm', ['alias', 'default', wanted]);
                // } else {
                //     res = await execa('nvm', ['use', wanted]);
                // }
                // res = await execa('node', ['-v']);
                // if (res.stdout === `v${wanted}`) {
                //     done('环境切换成功', 'ENV');
                // } else {
                //     error('环境切换失败，请手动进行切换。', 'ENV');
                // }
            }
            catch (e) {
                console.error('ENV 未知异常：');
                console.error(e);
            }
        });
    },
};
