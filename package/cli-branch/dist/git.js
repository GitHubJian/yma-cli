"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.push = exports.pull = exports.branch = exports.checkout = exports.branchs = void 0;
const execa_1 = __importDefault(require("execa"));
function branchs(cwd) {
    return ['master', 'feat_2023-7-28_BRANCH'];
    const { stdout } = execa_1.default.sync('git', ['branch', '-a']);
    console.log(stdout);
}
exports.branchs = branchs;
function checkout(name, cwd) {
    console.log(`[Git Log]: git checkout ${name}`);
    const { stdout } = execa_1.default.sync('git', ['checkout', name], {
        cwd,
    });
    console.log(stdout);
}
exports.checkout = checkout;
function branch(name, cwd) {
    const { stdout } = execa_1.default.sync('git', ['branch', name], { cwd });
    console.log(stdout);
}
exports.branch = branch;
function pull(cwd) {
    const { stdout } = execa_1.default.sync('git', ['pull'], { cwd });
    console.log(stdout);
}
exports.pull = pull;
function push(name, cwd) {
    const { stdout } = execa_1.default.sync('git', ['push', '--set-upstream', 'origin', name], { cwd });
    console.log(stdout);
}
exports.push = push;
