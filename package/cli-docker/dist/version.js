"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateVersion = exports.createNextVersion = exports.getVersion = void 0;
const fs_extra_1 = __importDefault(require("fs-extra"));
const semver_1 = __importDefault(require("semver"));
const yma_shared_util_1 = require("yma-shared-util");
function getVersion(filepath) {
    const content = fs_extra_1.default.readFileSync(filepath, { encoding: 'utf-8' });
    const lines = content.split('\n').filter(v => v);
    let firstLine = lines[0];
    let version = '1.0.0';
    if (firstLine.indexOf('# version') === 0) {
        let substr = firstLine.substring('# version'.length);
        version = semver_1.default.valid(substr);
        if (!/\d+\.\d+\.\d+/.test(version)) {
            throw 'Dockerfile 第一行不符合规范，Version 只支持正式的版本号，比如 1.0.0';
        }
        return version;
    }
    return '';
}
exports.getVersion = getVersion;
function createNextVersion(version, type) {
    let nextVersion = '1.0.0';
    if (!version) {
        (0, yma_shared_util_1.warn)(`Dockerfile 中不存在 Version 版本号，将自动更新为 ${version}。\n`, '[Docker]: ');
        return nextVersion;
    }
    const vMajor = semver_1.default.major(version);
    const vMinor = semver_1.default.minor(version);
    const vPatch = semver_1.default.patch(version);
    if (type === 'major') {
        nextVersion = `${vMajor + 1}.0.0`;
    }
    else if (type === 'minor') {
        nextVersion = `${vMajor}.${vMinor + 1}.0`;
    }
    else if (type === 'patch') {
        nextVersion = `${vMajor}.${vMinor}.${vPatch + 1}`;
    }
    else {
        nextVersion = `${vMajor}.${vMinor}.${vPatch + 1}`;
    }
    return nextVersion;
}
exports.createNextVersion = createNextVersion;
function updateVersion(filepath, version) {
    const content = fs_extra_1.default.readFileSync(filepath, { encoding: 'utf-8' });
    const lines = content.split('\n').filter(v => v);
    let firstLine = lines[0];
    if (firstLine.indexOf('# version') === 0) {
        lines.shift();
        lines.unshift(`# version ${version}\r\n`);
    }
    else {
        lines.unshift(`# version ${version}\r\n`);
    }
    const newContent = lines
        .filter(v => {
        if (v === '\r' || v === '\r\n') {
            return false;
        }
        return true;
    })
        .join('\n');
    fs_extra_1.default.writeFileSync(filepath, newContent, { encoding: 'utf-8' });
    (0, yma_shared_util_1.log)(`Version(${version}) 更新成功`, '[Docker]: ');
}
exports.updateVersion = updateVersion;
