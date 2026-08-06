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
const fs_extra_1 = __importDefault(require("fs-extra"));
const inquirer_1 = __importDefault(require("inquirer"));
const chalk_1 = __importDefault(require("chalk"));
function default_1(projectName, options) {
    return __awaiter(this, void 0, void 0, function* () {
        const cwd = options.cwd || process.cwd();
        const inCurrent = projectName === '.';
        const targetDir = path_1.default.resolve(cwd, projectName || '.');
        if (fs_extra_1.default.existsSync(targetDir)) {
            if (inCurrent) {
                const { ok } = yield inquirer_1.default.prompt([
                    {
                        name: 'ok',
                        type: 'confirm',
                        message: '在当前目录下创建项目？',
                    },
                ]);
                if (!ok) {
                    return;
                }
            }
            const files = fs_extra_1.default.readdirSync(targetDir);
            if (files.length > 0) {
                const { action } = yield inquirer_1.default.prompt([
                    {
                        name: 'action',
                        type: 'list',
                        message: `目标目录 ${chalk_1.default.cyan(targetDir)} 下存在文件，请选择执行方式：`,
                        choices: [
                            { name: '覆盖', value: 'overwrite' },
                            { name: '取消', value: false },
                        ],
                    },
                ]);
                if (!action) {
                    return;
                }
                else if (action === 'overwrite') {
                    console.log(`\n正在清空 ${chalk_1.default.cyan(targetDir)} ...`);
                    yield fs_extra_1.default.emptyDirSync(targetDir);
                }
            }
        }
        const { type } = yield inquirer_1.default.prompt([
            {
                name: 'type',
                type: 'list',
                message: '请选择创建仓库的类型：',
                choices: [
                    { name: 'WEB', value: 'web' },
                    { name: 'NODE', value: 'node' },
                ],
            },
        ]);
        const sourceDir = path_1.default.resolve(__dirname, `../public/${type}`);
        try {
            fs_extra_1.default.copySync(sourceDir, targetDir);
            console.log('\n目录复制成功！');
        }
        catch (err) {
            console.error('\n目录复制失败：' + err);
        }
    });
}
exports.default = default_1;
