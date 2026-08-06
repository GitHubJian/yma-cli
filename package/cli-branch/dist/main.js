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
const inquirer_1 = __importDefault(require("inquirer"));
const yma_shared_util_1 = require("yma-shared-util");
const git = __importStar(require("./git"));
const rc = (0, yma_shared_util_1.rc)('git');
function createTime(date) {
    let year = date.getFullYear();
    let month = date.getMonth() + 1;
    let day = date.getDate();
    let hour = date.getHours();
    let minute = date.getMinutes();
    let second = date.getSeconds();
    return [year, month, day, hour, minute, second].join('-');
}
function main(cwd) {
    return __awaiter(this, void 0, void 0, function* () {
        const rcContent = rc.load();
        const branchs = git.branchs(cwd);
        const choices = branchs.map(function (name) {
            let desc = '主干';
            if (!['master', 'main'].includes(name)) {
                const content = rcContent[name] || {};
                desc = content.desc || 'NULL';
            }
            return {
                name: `${name} (${desc})`,
                value: name,
            };
        });
        const answer = yield inquirer_1.default.prompt([
            {
                name: 'name',
                type: 'input',
                message: '请输入分支名：',
                default: `feat_${createTime(new Date())}_BRANCH`,
            },
            {
                name: 'main',
                type: 'list',
                message: '选择源分支',
                choices: choices,
            },
            {
                name: 'desc',
                type: 'input',
                message: '请输入当前分支描述：',
            },
        ]);
        git.checkout(answer.main, cwd);
        // git.pull(cwd);
        git.branch(answer.name, cwd);
        git.checkout(answer.name, cwd);
        // git.push(answer.name, cwd);
        rcContent[answer.name] = {
            desc: answer.desc,
        };
        // 存储
        rc.save(rcContent);
    });
}
exports.default = main;
