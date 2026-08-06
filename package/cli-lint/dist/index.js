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
function commaSeparatedList(value) {
    return value.split(',').map(v => v.trim());
}
module.exports = {
    command: 'lint',
    describe: 'Lint 格式化项目',
    builder: function builder(yargs) {
        yargs.options('paths', {
            type: 'string',
            description: '传入待格式化的文件（夹）路径',
            default: '',
        });
        return yargs;
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            const paths = commaSeparatedList(argv.paths || '.');
            yield (0, main_1.default)(paths, process.cwd());
        });
    },
};
