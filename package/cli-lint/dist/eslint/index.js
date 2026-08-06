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
const eslint_1 = require("eslint");
const chalk_1 = __importDefault(require("chalk"));
const text_table_1 = __importDefault(require("text-table"));
const is_dir_1 = __importDefault(require("../util/is-dir"));
const find_files_1 = __importDefault(require("../util/find-files"));
const strip_ansi_1 = __importDefault(require("../util/strip-ansi"));
function translateOptions(configPath) {
    const global = [
        // browser
        'window',
        'document',
        // unit test
        'jest',
        'describe',
        'it',
        'expect',
        'beforeEach',
        'afterEach',
        // commonjs
        'require',
        'module',
        'exports',
        // node
        'global',
        'process',
        '__dirname',
        '__filename',
    ];
    return {
        allowInlineConfig: true,
        cache: false,
        errorOnUnmatchedPattern: false,
        extensions: ['.js', '.jsx', '.ts', '.tsx', '.vue', '.mpx'],
        fix: true,
        ignore: true,
        ignorePath: path_1.default.resolve(__dirname, '../../public/.eslintignore'),
        overrideConfig: {
            globals: global &&
                global.reduce((obj, name) => {
                    if (name.endsWith(':true')) {
                        obj[name.slice(0, -5)] = 'writable';
                    }
                    else {
                        obj[name] = 'readonly';
                    }
                    return obj;
                }, {}),
        },
        overrideConfigFile: configPath,
        useEslintrc: false,
    };
}
function classify(paths) {
    const extnames = ['.jsx', '.js', '.ts', '.tsx', '.vue', '.mpx'];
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
    const filepathsMap = {};
    for (let i = 0, len = allFilepaths.length; i < len; i++) {
        const filepath = allFilepaths[i];
        const extname = path_1.default.extname(filepath);
        filepathsMap[extname] = filepathsMap[extname] || [];
        filepathsMap[extname].push(filepath);
    }
    return filepathsMap;
}
function resolveOptionsPath(extname) {
    if (extname === '.js') {
        return require.resolve('./options/js');
    }
    if (extname === '.tsx') {
        return require.resolve('./options/tsx');
    }
    if (extname === '.ts') {
        return require.resolve('./options/ts');
    }
    if (extname === '.vue' || extname === '.mpx') {
        return require.resolve('./options/vue');
    }
    if (extname === '.jsx') {
        return require.resolve('./options/jsx');
    }
}
function lint(files, extname) {
    return __awaiter(this, void 0, void 0, function* () {
        const optionsPath = resolveOptionsPath(extname);
        const opts = translateOptions(optionsPath);
        const engine = new eslint_1.ESLint(opts);
        const results = yield engine.lintFiles(files);
        return results;
    });
}
function countErrors(results) {
    let errorCount = 0;
    let warningCount = 0;
    for (const result of results) {
        errorCount += result.errorCount;
        warningCount += result.warningCount;
    }
    return {
        errorCount,
        warningCount,
    };
}
exports.countErrors = countErrors;
function pathRelative(cwd, filepath) {
    return path_1.default.relative(cwd, filepath);
}
function formatLog(results, cwd) {
    let output = '\n';
    let errorCount = 0;
    let warningCount = 0;
    results.forEach(result => {
        const messages = result.messages;
        if (messages.length === 0) {
            return;
        }
        errorCount += result.errorCount;
        warningCount += result.warningCount;
        const filepath = pathRelative(cwd, result.filePath);
        output += `${chalk_1.default.underline(filepath)}\n`;
        output += `${(0, text_table_1.default)(messages.map(message => {
            let messageType;
            if (message.fatal || message.severity === 2) {
                messageType = chalk_1.default.red('error');
            }
            else {
                messageType = chalk_1.default.yellow('warning');
            }
            return [
                '',
                message.line || 0,
                message.column || 0,
                messageType,
                message.message.replace(/([^ ])\.$/u, '$1'),
                chalk_1.default.dim(message.ruleId || ''),
            ];
        }), {
            align: ['', 'r', 'l'],
            stringLength(str) {
                return (0, strip_ansi_1.default)(str).length;
            },
        })
            .split('\n')
            .map(el => el.replace(/(\d+)\s+(\d+)/u, (m, p1, p2) => chalk_1.default.dim(`${p1}:${p2}`)))
            .join('\n')}\n\n`;
    });
    const total = errorCount + warningCount;
    return total > 0 ? chalk_1.default.reset(output) : '';
}
exports.formatLog = formatLog;
function default_1(filepaths, cwd) {
    return __awaiter(this, void 0, void 0, function* () {
        const maps = classify(filepaths);
        const keys = Object.keys(maps);
        const results = [];
        for (let i = 0, len = keys.length; i < len; i++) {
            const key = keys[i];
            const currentFilepaths = maps[key];
            const curerntResults = yield lint(currentFilepaths, key);
            yield eslint_1.ESLint.outputFixes(curerntResults);
            results.push(...curerntResults);
        }
        return results;
    });
}
exports.default = default_1;
