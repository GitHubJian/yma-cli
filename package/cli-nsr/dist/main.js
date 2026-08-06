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
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const os_1 = __importDefault(require("os"));
const ini_1 = __importDefault(require("ini"));
const inquirer_1 = __importDefault(require("inquirer"));
const yma_shared_util_1 = require("yma-shared-util");
function update(registry, dirs) {
    let flag = false;
    for (let i = 0; i < dirs.length && !flag; i++) {
        const context = dirs[i];
        const filepath = path_1.default.resolve(context, '.npmrc');
        const isExists = fs_1.default.existsSync(filepath) && fs_1.default.statSync(filepath).isFile();
        if (isExists) {
            const oldData = ini_1.default.parse(fs_1.default.readFileSync(filepath, { encoding: 'utf-8' }));
            const newData = Object.assign({}, oldData, {
                registry,
            });
            const content = ini_1.default.stringify(newData);
            try {
                fs_1.default.writeFileSync(filepath, content, { encoding: 'utf-8' });
                (0, yma_shared_util_1.done)(`更新完成: ${context}/.npmrc`, '[YMA NSR]');
                console.log();
                flag = true;
            }
            catch (error) { }
        }
    }
    if (!flag) {
        (0, yma_shared_util_1.error)('未能成功更新 .npmrc 文件，请手动更新', '[YMA NSR]');
    }
}
function main(context) {
    return __awaiter(this, void 0, void 0, function* () {
        (0, yma_shared_util_1.log)('感谢使用 NPM 源切换工具 ...', '[YMA NSR]');
        console.log();
        const registryList = require('../public/registry.js');
        const { registry } = yield inquirer_1.default.prompt([
            {
                name: 'registry',
                type: 'list',
                message: '请选择镜像源：',
                choices: registryList,
            },
        ]);
        update(registry, [context, os_1.default.homedir()]);
    });
}
exports.default = main;
