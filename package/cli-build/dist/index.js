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
const yma_config_plugin_1 = __importDefault(require("yma-config-plugin"));
const build_1 = __importDefault(require("./build"));
module.exports = {
    command: 'build',
    describe: 'Webpack Production 模式构建',
    builder: function builder(yargs) {
        process.env.NODE_ENV = 'production';
        return yargs
            .options('minimize', {
            type: 'boolean',
            description: '是否压缩',
            default: true,
        })
            .options('entry', {
            type: 'string',
            description: 'Entry 入口类型(spa|mpa|dll)',
            default: 'mpa',
        })
            .options('semver', {
            type: 'string',
            description: '本次构建的版本(0.0.0)',
        })
            .options('report', {
            type: 'string',
            description: '是否生成构建报告',
            default: false,
        });
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            const api = new yma_config_plugin_1.default(process.cwd(), 'production', {
                minimize: argv.minimize,
                config: argv.config,
                entry: argv.entry,
            });
            yield (0, build_1.default)(argv, api);
        });
    },
};
