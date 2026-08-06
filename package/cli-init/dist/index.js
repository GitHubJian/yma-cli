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
const creator_1 = __importDefault(require("./creator"));
module.exports = {
    command: 'init',
    describe: '快速创建仓库',
    builder: function builder(yargs) {
        yargs.options('name', {
            alias: 'n',
            type: 'string',
            description: '目录名',
            default: '.',
        });
        yargs.options('cwd', {
            type: 'string',
            description: '执行上下文路径',
            default: process.cwd(),
        });
        return yargs;
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield (0, creator_1.default)(argv.name, {
                    cwd: argv.cwd,
                });
            }
            catch (error) {
                console.log(error);
            }
        });
    },
};
