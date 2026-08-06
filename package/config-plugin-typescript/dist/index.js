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
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
function default_1(api) {
    return __awaiter(this, void 0, void 0, function* () {
        const apply = (chain) => {
            chain.resolve.extensions.prepend('.ts').prepend('.tsx');
            chain.resolveLoader.modules.prepend(path_1.default.join(__dirname, 'node_modules'));
            const tsRule = chain.module.rule('ts').test(/\.ts$/);
            tsRule.use('babel-loader').loader(require.resolve('babel-loader'));
            tsRule
                .use('ts-loader')
                .loader(require.resolve('ts-loader'))
                .options({
                transpileOnly: true,
                appendTsSuffixTo: ['\\.vue$'],
                happyPackMode: api.isProd,
            });
        };
        api.chainWebpack(apply);
    });
}
exports.default = default_1;
