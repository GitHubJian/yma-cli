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
const path_1 = __importDefault(require("path"));
const main_1 = __importDefault(require("./main"));
module.exports = {
    command: 'base64',
    describe: '压缩文件夹',
    builder: function builder(yargs) {
        yargs.options('folder', {
            type: 'string',
            description: '待转换的文件夹',
            demandOption: true,
        });
        yargs.options('extnames', {
            type: 'string',
            description: '匹配文件名后缀',
            default: '.svg,.png,.jpg,.jpeg',
        });
        yargs.options('esModule', {
            type: 'string',
            description: '以ESModule形式输出',
            default: 'true',
        });
        // TODO keyType, 大驼峰，驼峰，下划线，默认
        return yargs;
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const resource = path_1.default.resolve(process.cwd(), argv.folder);
                const extnames = argv.extnames
                    .split(',')
                    .map(function (str) {
                    return str.trim();
                })
                    .filter(v => v);
                (0, main_1.default)({
                    folder: resource,
                    extnames: extnames,
                    esModule: argv.esModule === 'true',
                });
            }
            catch (e) {
                console.error(e);
            }
        });
    },
};
