"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
const rules_1 = __importDefault(require("./rules"));
module.exports = {
    extends: [],
    ignoreFiles: ['node_modules/**', 'dist/**', 'coverage/**', 'output/**'],
    plugins: ['stylelint-order'],
    rules: rules_1.default,
};
