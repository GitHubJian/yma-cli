"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadOptions = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const chalk_1 = __importDefault(require("chalk"));
const logger_1 = require("./logger");
const module_1 = require("./module");
function loadOptions(filename, cwd = process.cwd()) {
    let fileConfig;
    const possibleConfigPaths = [filename];
    let fileConfigPath;
    for (const p of possibleConfigPaths) {
        const resolvedPath = path_1.default.resolve(cwd, p);
        if (resolvedPath && fs_1.default.existsSync(resolvedPath)) {
            fileConfigPath = resolvedPath;
            break;
        }
    }
    if (fileConfigPath) {
        try {
            fileConfig = (0, module_1.loadModule)(fileConfigPath, cwd);
            if (typeof fileConfig === 'function') {
                fileConfig = fileConfig();
            }
            if (!fileConfig || typeof fileConfig !== 'object') {
                fileConfig = null;
            }
        }
        catch (e) {
            (0, logger_1.error)(`Error loading ${chalk_1.default.bold(fileConfigPath)}`);
            throw e;
        }
    }
    return fileConfig;
}
exports.loadOptions = loadOptions;
