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
const gen_1 = __importDefault(require("./gen"));
const options = {
    command: 'gi',
    describe: '生成默认导出文件 Index',
    builder: function builder(yargs) {
        process.env.NODE_ENV = 'development';
        yargs
            .options('cwd', {
            type: 'string',
            description: '执行上下文',
            default: process.cwd(),
        })
            .options('tool', {
            type: 'string',
            description: '类型(Util or Component)',
            default: 'util',
        })
            .options('filetype', {
            type: 'string',
            description: '查找文件类型',
            default: 'js',
        })
            .options('exportFilename', {
            type: 'string',
            description: '导出文件的名字',
            default: 'index',
        })
            .options('exportContentType', {
            type: 'string',
            description: '导出文件内容类型',
            default: 'unite',
        })
            .options('exportContentTarget', {
            type: 'string',
            description: '生成文件的类型',
            default: 'module',
        })
            .options('ignore', {
            type: 'string',
            description: '忽略文件前缀',
            default: '_',
        });
        return yargs;
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            yield (0, gen_1.default)(argv.cwd, argv);
        });
    },
};
module.exports = options;
