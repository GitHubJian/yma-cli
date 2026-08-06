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
Object.defineProperty(exports, "__esModule", { value: true });
const yma_package_manager_1 = require("yma-package-manager");
const yma_shared_util_1 = require("yma-shared-util");
function default_1(context = process.cwd(), forcePackageManager = 'npm') {
    return __awaiter(this, void 0, void 0, function* () {
        (0, yma_shared_util_1.log)('尝试复制 NPMRC 中 Auth Token...', 'COPY');
        (0, yma_shared_util_1.log)();
        context = context || process.cwd();
        const pm = new yma_package_manager_1.PackageManager({
            context: context,
            forcePackageManager: forcePackageManager,
        });
        const registry = yield pm.getRegistry();
        const auth = yield pm.getAuthConfig('');
        if (auth.token) {
            (0, yma_shared_util_1.info)('当前 Auth Token: ', 'COPY');
            (0, yma_shared_util_1.info)(auth.token, 'COPY');
            let copied = '';
            try {
                require('clipboardy').writeSync(auth.token);
                copied = yma_shared_util_1.chalk.dim('(copied to clipboard)');
            }
            catch (e) {
                console.log(e);
            }
            (0, yma_shared_util_1.log)();
            if (copied) {
                (0, yma_shared_util_1.done)(`复制 Auth Token 成功。${copied}`, 'COPY');
            }
            else {
                (0, yma_shared_util_1.error)('复制 Auth Token 失败，请手动复制。', 'COPY');
            }
        }
        else {
            (0, yma_shared_util_1.error)(`未找到该域 (${registry}) 的 Token。`, 'COPY');
        }
    });
}
exports.default = default_1;
