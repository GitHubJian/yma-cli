"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const vue_1 = __importDefault(require("./base/vue"));
const isTypescriptRepo = fs_1.default.existsSync(path_1.default.resolve(process.cwd(), 'tsconfig.json'));
const config = Object.assign({ extends: ['./base/index'] }, vue_1.default);
config.parserOptions = config.parserOptions || {};
config.parserOptions.parser = isTypescriptRepo ? '@typescript-eslint/parser' : '@babel/eslint-parser';
module.exports = Object.assign({}, config);
