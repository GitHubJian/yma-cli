"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rc = void 0;
const path_1 = __importDefault(require("path"));
const os_1 = __importDefault(require("os"));
const fs_1 = __importDefault(require("fs"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const deepmerge_1 = __importDefault(require("deepmerge"));
function xdgConfigPath(moduleName) {
    const xdgConfigHome = process.env.XDG_CONFIG_HOME;
    if (xdgConfigHome) {
        const rcDir = path_1.default.join(xdgConfigHome, moduleName);
        if (!fs_extra_1.default.existsSync(rcDir)) {
            fs_extra_1.default.ensureDirSync(rcDir, 0o700);
        }
        return path_1.default.join(rcDir, `.${moduleName}rc`);
    }
}
function migrateWindowsConfigPath(moduleName) {
    if (process.platform !== 'win32') {
        return;
    }
    const appData = process.env.APPDATA;
    if (appData) {
        const rcDir = path_1.default.join(appData, moduleName);
        const rcFile = path_1.default.join(rcDir, `.${moduleName}rc`);
        const properRcFile = path_1.default.join(os_1.default.homedir(), rcFile);
        if (fs_extra_1.default.existsSync(rcFile)) {
            try {
                if (fs_extra_1.default.existsSync(properRcFile)) {
                    fs_extra_1.default.removeSync(rcFile);
                }
                else {
                    fs_extra_1.default.removeSync(rcFile, properRcFile);
                }
            }
            catch (e) { }
        }
    }
}
function getRcPath(moduleName) {
    migrateWindowsConfigPath(moduleName);
    return process.env.CLI_CONFIG_PATH || xdgConfigPath(moduleName) || path_1.default.join(os_1.default.homedir(), `.${moduleName}rc`);
}
function rc(name, defaults = {}) {
    let rcPath = getRcPath(name);
    let cachedOptions;
    function load() {
        if (cachedOptions) {
            return cachedOptions;
        }
        if (fs_1.default.existsSync(rcPath)) {
            try {
                cachedOptions = JSON.parse(fs_1.default.readFileSync(rcPath, 'utf-8'));
            }
            catch (e) {
                console.error('Error loading saved preferences: ' +
                    `~/.${name}rc may be corrupted or have syntax errors. ` +
                    `(${e.message})`);
                process.exit(1);
            }
            return cachedOptions;
        }
        return {};
    }
    function save(toSave = {}) {
        const options = (0, deepmerge_1.default)({}, load(), toSave);
        if (defaults) {
            for (const key in options) {
                if (!(key in defaults)) {
                    delete options[key];
                }
            }
        }
        cachedOptions = options;
        try {
            fs_1.default.writeFileSync(rcPath, JSON.stringify(options, null, 2));
            return true;
        }
        catch (e) {
            console.error('Error saving preferences: ' +
                `make sure you have write access to ${rcPath}.\n` +
                `(${e.message})`);
        }
    }
    return {
        load,
        save,
    };
}
exports.rc = rc;
