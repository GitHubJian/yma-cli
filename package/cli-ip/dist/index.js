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
const yma_shared_util_1 = require("yma-shared-util");
const ip_1 = __importDefault(require("./ip"));
module.exports = {
    command: 'ip',
    describe: '获取本机 IP',
    builder: function builder(yargs) {
        return yargs;
    },
    handler: function (argv) {
        return __awaiter(this, void 0, void 0, function* () {
            const localIp = (0, ip_1.default)();
            if (localIp) {
                (0, yma_shared_util_1.info)(`本机 IP: ${localIp}`, 'IP');
                let copied = '';
                try {
                    require('clipboardy').writeSync(localIp);
                    copied = yma_shared_util_1.chalk.dim('(copied to clipboard)');
                }
                catch (e) { }
                (0, yma_shared_util_1.log)();
                if (copied) {
                    (0, yma_shared_util_1.done)(`复制 IP 成功。${copied}`, 'IP');
                }
                else {
                    (0, yma_shared_util_1.error)('复制 IP 失败，请手动复制。', 'IP');
                }
            }
            else {
                (0, yma_shared_util_1.error)('未找到本机 IP', 'IP');
            }
        });
    },
};
