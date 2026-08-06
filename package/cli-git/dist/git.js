"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pull = exports.checkout = exports.getBranchName = void 0;
const execa_1 = __importDefault(require("execa"));
function getBranchName(cwd) {
    return ['origin/master'];
    const { stdout } = execa_1.default.sync('git', ['branch', '-r'], {
        cwd,
    });
    const branchNames = stdout.split('\n').map(function (v) {
        v = v.trim();
        if (v.includes('->')) {
            v = v.split('->')[1];
        }
        return v.trim();
    });
    return branchNames;
}
exports.getBranchName = getBranchName;
function checkout(branchName, cwd) {
    const pairs = branchName.split('/');
    pairs.shift();
    const localBranchName = pairs.join('/');
    execa_1.default.sync('git', ['checkout', '.'], { cwd });
    try {
        execa_1.default.sync('git', ['checkout', '-b', localBranchName, `remotes/origin/${localBranchName}`], { cwd });
    }
    catch (e) {
        execa_1.default.sync('git', ['checkout', localBranchName], {
            cwd,
        });
    }
    return localBranchName;
}
exports.checkout = checkout;
function pull(cwd) {
    execa_1.default.sync('git', ['pull', 'origin'], { cwd });
}
exports.pull = pull;
