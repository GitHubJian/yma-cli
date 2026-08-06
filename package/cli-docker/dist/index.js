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
    command: 'docker',
    // command: 'docker <cmd>',
    describe: '在 Web 项目中构建 Docker 镜像',
    builder: function builder(yargs) {
        // yargs.options('cmd', {
        //     type: 'string',
        //     default: 'build',
        //     description: '执行 Build 命令',
        // });
        yargs.options('type', {
            type: 'string',
            default: 'patch',
            description: '版本号自增方案',
        });
        yargs.options('cwd', {
            type: 'string',
            description: '执行上下文',
        });
        return yargs;
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                (0, main_1.default)({
                    type: argv.type,
                    cwd: argv.cwd || process.cwd(),
                });
            }
            catch (e) {
                console.error(e);
            }
        });
    },
};
