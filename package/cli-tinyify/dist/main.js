"use strict";
/**
 * @file index.js
 * @desc 压缩
 */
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
exports.tinyify = void 0;
/* eslint-disable no-undef */
const path_1 = __importDefault(require("path"));
const tinify_1 = __importDefault(require("tinify"));
const glob_1 = __importDefault(require("glob"));
const progress_1 = __importDefault(require("progress"));
const mime_types_1 = __importDefault(require("mime-types"));
const yma_shared_util_1 = require("yma-shared-util");
const util_1 = require("./util");
const option_1 = require("./option");
const VALIDATE_SUCCESS_CODE = 0;
const VALIDATE_FAIL_CODE = 1;
const TOKEN_MAX_LIMIT = 500;
/**
 * 分组筛选符合规范的图片信息
 * @param {string[]} inputs 待压缩的图片链接
 * @param {Cached | null} cached 已经压缩过的图片信息
 * @param {string} cwd 运行时目录
 * @returns {FilterReturns}
 */
function filter(inputs, cached, cwd) {
    const repeateds = [];
    const filteds = [];
    if (!cached) {
        inputs.forEach(function (input) {
            const source = (0, util_1.readImageFile)(input);
            const oldHash = (0, util_1.createContentHash)(source);
            filteds.push({
                input: input,
                source: source,
                oldHash: oldHash,
            });
        });
        return {
            repeateds: [],
            filteds: filteds,
        };
    }
    inputs.forEach(function (input) {
        const source = (0, util_1.readImageFile)(input);
        const oldHash = (0, util_1.createContentHash)(source);
        const isCached = (cached.list || []).find(function (fileinfo) {
            return fileinfo.newHash === oldHash || fileinfo.oldHash === oldHash;
        }) ||
            (cached.exclude || []).find(function (fileinfo) {
                return fileinfo.oldHash === oldHash;
            });
        if (isCached) {
            const currentInput = input.replace(cwd, '');
            const existedInput = isCached.input;
            if (currentInput !== existedInput) {
                repeateds.push({
                    input: currentInput,
                    repeated: existedInput,
                });
            }
        }
        else {
            filteds.push({
                input: input,
                source: source,
                oldHash: oldHash,
            });
        }
    });
    return {
        repeateds,
        filteds,
    };
}
/**
 * 获取分组
 * @param {Filted[]} filteds 整体数组
 * @param {number} start 起始位置
 * @param {number} length 长度
 * @returns {Filted[]}
 */
function getCurrentFilteds(filteds, start, length) {
    return filteds.slice(start, start + length);
}
/**
 * 验证token是否可用
 * @returns {ValidTokenReturns}
 */
function validToken() {
    return new Promise(resolve => {
        tinify_1.default.validate(function (err) {
            if (err) {
                resolve({
                    code: VALIDATE_FAIL_CODE,
                    compressionCount: TOKEN_MAX_LIMIT,
                });
            }
            else {
                resolve({
                    code: VALIDATE_SUCCESS_CODE,
                    compressionCount: tinify_1.default.compressionCount,
                });
            }
        });
    });
}
/**
 * 将token与待处理图片进行分组
 * @param {string[]} tokens tokens 信息
 * @param {Filted[]} filteds 待处理图片信息
 * @returns {Promise<TokenGroup[]>}
 */
function createTokenGroups(tokens, filteds) {
    return __awaiter(this, void 0, void 0, function* () {
        let idx = 0;
        let pos = 0;
        const tokenGroups = [];
        while (pos < filteds.length && idx < tokens.length) {
            const token = tokens[idx];
            tinify_1.default.key = token;
            const { code, compressionCount } = yield validToken();
            if (code === VALIDATE_SUCCESS_CODE && compressionCount < TOKEN_MAX_LIMIT) {
                const restCount = TOKEN_MAX_LIMIT - compressionCount;
                const currentFilteds = getCurrentFilteds(filteds, pos, TOKEN_MAX_LIMIT - compressionCount);
                pos += restCount;
                tokenGroups.push({
                    token,
                    filteds: currentFilteds,
                });
            }
            idx++;
        }
        if (pos < filteds.length) {
            // token 不够用
        }
        return tokenGroups;
    });
}
function _upload(input, token) {
    tinify_1.default.key = token;
    const source = tinify_1.default.fromFile(input);
    return source.toBuffer();
}
/**
 * 上传图片
 * @param {string} input 图片绝对路径
 * @param {string} token token
 * @param {number} retry 重试次数
 * @returns {UploadReturns}
 */
function upload(input, token, retry = 3) {
    return __awaiter(this, void 0, void 0, function* () {
        let retryCount = 0;
        let data;
        let error;
        while (retryCount < retry) {
            try {
                data = yield _upload(input, token);
                break;
            }
            catch (e) {
                error = e;
                retryCount++;
            }
        }
        return {
            input,
            data,
            error,
        };
    });
}
/**
 * Uint8Array 转 String
 * @param {Uint8Array} u8a 数据
 * @returns {string}
 */
function Uint8ArrayToStr(u8a) {
    let str = '';
    for (const v of u8a) {
        str += String.fromCharCode(u8a[v]);
    }
    return str;
}
/**
 * 生成图片
 * @param {Result[]} results
 * @param {string} cwd
 */
function write(results, cwd) {
    for (let i = 0, len = results.length; i < len; i++) {
        const result = results[i];
        if (!result.error && !result.repeated) {
            const buffer = Buffer.from(result.data);
            (0, util_1.writeImageFile)(`${cwd}${result.input}`, buffer);
        }
    }
}
/**
 * 写入缓存
 * @param {string} filepath 缓存文件信息
 * @param { Result[]} results 压缩结果
 * @param {Cached} cached 缓存文件信息
 */
function writeCached(filepath, results, cached) {
    const list = [];
    const exclude = [];
    results.forEach(function (result) {
        if (result.error) {
            exclude.push({
                input: result.input,
                oldHash: result.oldHash, // 存储原文件 hash
            });
        }
        else if (!result.error && !result.repeated) {
            list.push({
                input: result.input,
                oldHash: result.oldHash,
                newHash: result.newHash,
                data: Uint8ArrayToStr(result.data),
            });
        }
    });
    const value = {
        list,
        exclude,
    };
    const toSave = (0, util_1.merge)(cached || {}, value);
    (0, util_1.saveCache)(filepath, toSave);
}
/**
 * 压缩
 * @param {string[]} allInputs 待处理图片绝对路径
 * @param {Options} opts 配置信息
 */
function tinyify(allInputs, tokens, opts) {
    return __awaiter(this, void 0, void 0, function* () {
        const cwd = opts.cwd;
        (0, yma_shared_util_1.info)('Checking', 'Tinyify');
        (0, yma_shared_util_1.log)(cwd);
        (0, yma_shared_util_1.log)('');
        let bar;
        const cachepath = path_1.default.resolve(cwd, 'config', 'tinyify-config.json');
        const cached = (0, util_1.loadCache)(cachepath);
        const { filteds, repeateds } = filter(allInputs, cached, cwd);
        if (filteds.length > 0) {
            bar = new progress_1.default('[:bar] :current/:total :percent', {
                total: filteds.length,
                width: 40,
            });
            bar.render();
            const tokenGroups = yield createTokenGroups(tokens, filteds);
            let idx = 0;
            const results = [];
            while (idx < tokenGroups.length) {
                let pos = 0;
                const token = tokenGroups[idx].token;
                const filteds = tokenGroups[idx].filteds;
                while (pos < filteds.length) {
                    const filted = filteds[pos];
                    const uploaded = results.find(function (result) {
                        return result.oldHash === filted.oldHash || result.newHash === filted.oldHash;
                    });
                    if (uploaded) {
                        results.push(Object.assign(Object.assign({}, uploaded), { input: filted.input.replace(cwd, ''), repeated: uploaded.input }));
                    }
                    else {
                        const result = yield upload(filted.input, token);
                        results.push({
                            input: result.input.replace(cwd, ''),
                            data: result.data,
                            error: result.error,
                            source: filted.source,
                            oldHash: filted.oldHash,
                            newHash: (0, util_1.createContentHash)(Buffer.from(result.data)),
                        });
                    }
                    pos++;
                    if (bar) {
                        bar.tick();
                    }
                }
                idx++;
            }
            (0, util_1.print)('');
            (0, yma_shared_util_1.done)('本次压缩文件：', 'Tinyify');
            (0, util_1.printTinyify)(results);
            write(results, cwd);
            writeCached(cachepath, results, cached);
        }
        else if (repeateds.length > 0) {
            (0, util_1.print)('');
            (0, yma_shared_util_1.error)('输出重复文件：', 'Tinyify');
            (0, util_1.printRepeated)(repeateds);
        }
        else {
            (0, yma_shared_util_1.done)('Not Found', 'Tinyify');
        }
        return;
    });
}
exports.tinyify = tinyify;
/**
 * main
 * @param {Options} opts 配置信息
 */
function main(cliOpts) {
    return __awaiter(this, void 0, void 0, function* () {
        const options = (0, option_1.loadOptions)();
        const mimes = options.mimes;
        const cwd = cliOpts.cwd;
        const folders = cliOpts.folders;
        const inputs = folders
            .map(folder => {
            const absoultePath = path_1.default.resolve(cwd, folder);
            const pattern = `${absoultePath}/**`;
            const allFilePaths = glob_1.default.sync(pattern, {
                dot: true,
                nodir: true,
                ignore: ['**/node_modules/**', '**/coverage/**'],
            });
            const expectedFilePaths = allFilePaths.filter((p) => {
                return mimes.includes(mime_types_1.default.contentType(path_1.default.basename(p)));
            });
            return expectedFilePaths;
        })
            .reduce((prev, cur) => {
            prev = prev.concat(cur);
            return prev;
        }, []);
        tinyify(inputs, options.tokens, { cwd });
        return;
    });
}
exports.default = main;
