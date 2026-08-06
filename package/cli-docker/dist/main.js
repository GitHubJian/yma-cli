"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const yma_shared_util_1 = require("yma-shared-util");
const version_1 = require("./version");
const execa_1 = require("./execa");
const read_pkg_1 = __importDefault(require("./read-pkg"));
function main({ type, cwd }) {
    (0, yma_shared_util_1.info)('构建中 ...\n', '[Docker]: ');
    let name = 'output';
    try {
        const pkg = (0, read_pkg_1.default)(cwd);
        name = pkg.name;
    }
    catch (err) {
        (0, yma_shared_util_1.error)(err, '[Docker]: ');
    }
    const filepath = path_1.default.resolve(cwd, 'Dockerfile');
    const version = (0, version_1.getVersion)(filepath);
    // 如果 version 为 '' 则是第一次使用，直接将使用 1.0.0 版本
    const nextVersion = (0, version_1.createNextVersion)(version, type);
    (0, version_1.updateVersion)(filepath, nextVersion);
    (0, execa_1.build)(name, nextVersion, {
        cwd,
    });
    (0, execa_1.save)(name, nextVersion, { cwd });
    (0, yma_shared_util_1.log)('构建完成', '[Docker]: ');
}
exports.default = main;
