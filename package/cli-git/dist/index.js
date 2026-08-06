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
const dayjs_1 = __importDefault(require("dayjs"));
const main_1 = __importDefault(require("./main"));
function getDay(now) {
    return (0, dayjs_1.default)(now).format('YYYY-MM-DD');
}
function split(str) {
    return str.split(',').map(v => v.trim());
}
module.exports = {
    command: 'git',
    describe: '统计团队 Repo 代码行数据',
    builder: function builder(yargs) {
        return yargs
            .options('repos', {
            type: 'string',
            description: '统计仓库',
        })
            .options('authors', {
            type: 'string',
            description: '统计同学',
        })
            .options('since', {
            type: 'string',
            description: '开始时间',
            default: getDay(Date.now()),
        })
            .options('until', {
            type: 'string',
            description: '结束时间',
            default: getDay(Date.now() + 24 * 60 * 60 * 1000),
        });
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            yield (0, main_1.default)(split(argv.repos), argv.since, argv.until, split(argv.authors));
        });
    },
};
