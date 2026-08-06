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
    command: 'tiny',
    describe: 'TinyPNG 压缩图片',
    builder: function builder(yargs) {
        yargs.options('folders', {
            type: 'string',
            description: '压缩当前文件夹中图片，以逗号分割',
            default: 'src',
        });
        return yargs;
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            const cwd = process.cwd();
            const folders = commaSeparatedList(argv.folders);
            yield (0, main_1.default)({
                cwd,
                folders: folders,
            });
        });
    },
};
