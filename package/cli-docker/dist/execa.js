"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLocalVersions = exports.save = exports.build = void 0;
const execa_1 = __importDefault(require("execa"));
const yma_shared_util_1 = require("yma-shared-util");
function build(name, version, { cwd } = { cwd: '.' }) {
    const output = execa_1.default.sync(`docker build -t ${name}:${version} ${cwd}`, {
        cwd: cwd,
    });
    console.log(output.stdout);
    return output.stdout;
}
exports.build = build;
function save(name, version, { cwd } = { cwd: process.cwd() }) {
    const output = execa_1.default.sync(`docker save -o ${name}-${version}.tar ${name}:${version}`, {
        cwd: cwd,
    });
    console.log(output.stdout);
    return output.stdout;
}
exports.save = save;
function getLocalVersions(name, { cwd } = { cwd: process.cwd() }) {
    try {
        const output = execa_1.default.sync(`docker images ${name} --format "{{.Tag}}"`, {
            cwd: cwd,
        });
        const { stdout } = output;
        const list = stdout.split('\n');
        return list;
    }
    catch (e) {
        (0, yma_shared_util_1.error)(e, '[Docker]: ');
        return [];
    }
}
exports.getLocalVersions = getLocalVersions;
