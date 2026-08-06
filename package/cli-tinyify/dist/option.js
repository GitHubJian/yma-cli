"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadOptions = exports.rcPath = void 0;
/**
 * @file util/option.js
 * @desc 配置信息
 */
const fs_1 = __importDefault(require("fs"));
const yma_shared_util_1 = require("yma-shared-util");
const util_1 = require("./util");
// 全局配置文件
exports.rcPath = (0, util_1.getRcPath)('.tinyifyrc');
const defaults = {
    tokens: [],
    mimes: ['image/png', 'image/jpeg'],
};
/**
 * 加载本地配置文件
 * @returns {Options}
 */
function loadOptions() {
    var _a;
    if (fs_1.default.existsSync(exports.rcPath)) {
        try {
            const rc = JSON.parse(fs_1.default.readFileSync(exports.rcPath, 'utf-8'));
            const options = (0, util_1.merge)(defaults, rc);
            if (((_a = options.tokens) === null || _a === void 0 ? void 0 : _a.length) === 0) {
                throw 'Not Found Tokens at ~/.tinyifyrc';
            }
            return options;
        }
        catch (e) {
            (0, yma_shared_util_1.error)('配置文件异常', 'Tinyify');
            process.exit();
        }
    }
    (0, yma_shared_util_1.error)('Not Found ~/.tinyifyrc', 'Tinyify');
    process.exit();
}
exports.loadOptions = loadOptions;
