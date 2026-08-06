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
const dev_1 = __importDefault(require("./dev"));
const options = {
    command: 'dev',
    describe: 'Webpack Development 模式构建',
    builder: function builder(yargs) {
        process.env.NODE_ENV = 'development';
        return yargs;
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            const api = new yma_config_plugin_1.default(process.cwd(), 'development', {
                config: argv.config,
            });
            yield (0, dev_1.default)({}, api);
        });
    },
};
module.exports = options;
