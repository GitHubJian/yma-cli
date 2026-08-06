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
exports.formatLog = exports.countErrors = void 0;
const path_1 = __importDefault(require("path"));
const stylelint_1 = require("stylelint");
const find_files_1 = __importDefault(require("../util/find-files"));
const is_dir_1 = __importDefault(require("../util/is-dir"));
function classify(paths) {
    const extnames = ['.less', '.css', '.vue'];
    const allFilepaths = [];
    for (let i = 0, len = paths.length; i < len; i++) {
        const filepath = paths[i];
        if ((0, is_dir_1.default)(filepath)) {
            const currentFilepaths = (0, find_files_1.default)(filepath);
            const realCurrentFilepaths = currentFilepaths.filter(function (p) {
                const currentExtname = path_1.default.extname(p);
                return extnames.includes(currentExtname);
            });
            allFilepaths.push(...realCurrentFilepaths);
        }
        else {
            const currentExtname = path_1.default.extname(filepath);
            if (extnames.includes(currentExtname)) {
                allFilepaths.push(filepath);
            }
        }
    }
    return allFilepaths;
}
function countErrors(linterResult) {
    let errorCount = 0;
    let warningCount = 0;
    const results = linterResult.results;
    results.forEach(function (result) {
        if (result.errored) {
            errorCount++;
        }
        warningCount += result.warnings.length;
    });
    return {
        errorCount,
        warningCount,
    };
}
exports.countErrors = countErrors;
function formatLog(linterResult, cwd) {
    return linterResult.output;
}
exports.formatLog = formatLog;
function default_1(files, cwd) {
    return __awaiter(this, void 0, void 0, function* () {
        const filepaths = classify(files);
        if (filepaths.length === 0) {
            return {
                errored: false,
                output: '',
                results: [],
            };
        }
        const options = {
            formatter: 'string',
            config: require('./options/less'),
            files: filepaths,
            globbyOptions: {
                cwd: cwd,
            },
            fix: true,
            configBasedir: __dirname,
        };
        const linterResult = yield (0, stylelint_1.lint)(options);
        return linterResult;
    });
}
exports.default = default_1;
