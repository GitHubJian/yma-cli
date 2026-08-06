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
const main_1 = __importDefault(require("./main"));
module.exports = {
    command: 'zip',
    describe: '压缩文件夹',
    builder: function builder(yargs) {
        yargs.options('folder', {
            type: 'string',
            description: '待压缩文件夹',
            default: './dist',
        });
        yargs.options('others', {
            type: 'string',
            description: '额外的文件，以逗号拆分',
            default: '',
        });
        yargs.options('type', {
            type: 'string',
            description: '输出文件类型',
            default: 'zip',
            choices: ['zip', 'tar', 'tar.gz'],
        });
        yargs.options('tag', {
            alias: 't',
            type: 'boolean',
            default: true,
            description: '时间戳',
        });
        yargs.options('extnames', {
            type: 'string',
            description: '匹配文件名后缀',
            default: '.html,.js,.css,.json',
        });
        return yargs;
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const others = argv.others
                    .split(',')
                    .map(function (str) {
                    return str.trim();
                })
                    .filter(v => v);
                const extnames = argv.extnames
                    .split(',')
                    .map(function (str) {
                    return str.trim();
                })
                    .filter(v => v);
                (0, main_1.default)(argv.folder, others, {
                    cwd: process.cwd(),
                    type: argv.type,
                    tag: !!argv.tag,
                    extnames: extnames,
                });
            }
            catch (e) {
                console.error(e);
            }
        });
    },
};
