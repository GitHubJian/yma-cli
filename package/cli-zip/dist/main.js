"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const yma_zip_1 = __importDefault(require("yma-zip"));
const yma_shared_util_1 = require("yma-shared-util");
function default_1(name, others, { cwd, type, extnames, tag }) {
    (0, yma_zip_1.default)({
        foldername: name,
        others: others || [],
        ziptype: type || 'zip',
        includes: extnames || [],
        timestamp: tag !== false,
        cwd: cwd,
    }, function (err, data) {
        if (!err) {
            (0, yma_shared_util_1.log)('😃 压缩完成', '[Zip]');
        }
    });
}
exports.default = default_1;
