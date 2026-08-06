"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
const yma_shared_util_1 = require("yma-shared-util");
const table_1 = require("table");
const prettier_1 = __importDefault(require("./prettier"));
const eslint_1 = __importStar(require("./eslint"));
const stylelint_1 = __importStar(require("./stylelint"));
function print(eslintCount, stylelintCount) {
    const data = [
        ['', 'Error Count', 'Warn Count'],
        ['ESLint', yma_shared_util_1.chalk.red(eslintCount.errors), yma_shared_util_1.chalk.yellow(eslintCount.warnings)],
        ['StyleLint', yma_shared_util_1.chalk.red(stylelintCount.errors), yma_shared_util_1.chalk.yellow(stylelintCount.warnings)],
    ];
    const config = {
        columnDefault: {
            width: 20,
        },
        header: {
            alignment: 'center',
            content: '本次格式化内容如下',
        },
    };
    // @ts-ignore
    console.log((0, table_1.table)(data, config));
}
function main(paths, cwd) {
    return __awaiter(this, void 0, void 0, function* () {
        (0, yma_shared_util_1.log)('Prettier ...', '[YMA Lint]');
        (0, prettier_1.default)(paths, cwd);
        (0, yma_shared_util_1.log)('ESLint ...', '[YMA Lint]');
        const eslintResults = yield (0, eslint_1.default)(paths, cwd);
        const { errorCount: eslintErrorCount, warningCount: eslintWarningCount } = (0, eslint_1.countErrors)(eslintResults);
        (0, yma_shared_util_1.log)('StyleLint ...', '[YMA Lint]');
        const stylelintResult = yield (0, stylelint_1.default)(paths, cwd);
        const { errorCount: stylelintErrorCount, warningCount: stylelintWarningCount } = (0, stylelint_1.countErrors)(stylelintResult);
        (0, prettier_1.default)(paths, cwd);
        print({
            errors: eslintErrorCount,
            warnings: eslintWarningCount,
        }, {
            errors: stylelintErrorCount,
            warnings: stylelintWarningCount,
        });
        const eslintLog = (0, eslint_1.formatLog)(eslintResults, cwd);
        const stylelintLog = (0, stylelint_1.formatLog)(stylelintResult, cwd);
        console.log(eslintLog);
        console.log(stylelintLog);
    });
}
exports.default = main;
