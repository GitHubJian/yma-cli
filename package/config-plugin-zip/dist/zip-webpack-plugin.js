"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const yma_zip_1 = __importDefault(require("yma-zip"));
class ZipWebpackPlugin {
    constructor(options) {
        this.options = options;
    }
    apply(compiler) {
        const that = this;
        const output = compiler.options.output.path;
        const cwd = process.cwd();
        compiler.hooks.done.tapAsync('ZipWebpackPlugin', function (compilation, callback) {
            (0, yma_zip_1.default)({
                foldername: that.options.foldername || output,
                others: that.options.others || [],
                ziptype: that.options.ziptype || 'zip',
                includes: that.options.includes || [],
                timestamp: that.options.timestamp !== false,
                cwd: cwd,
            }, function (err, data) {
                callback(null);
            });
        });
    }
}
exports.default = ZipWebpackPlugin;
