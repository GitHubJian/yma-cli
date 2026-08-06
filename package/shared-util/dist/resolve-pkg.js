"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolvePkg = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
function resolvePkg(context) {
    if (fs_1.default.existsSync(path_1.default.join(context, 'package.json'))) {
        const content = fs_1.default.readFileSync(path_1.default.join(context, 'package.json'), 'utf-8');
        const json = JSON.parse(content);
        return json;
    }
    return null;
}
exports.resolvePkg = resolvePkg;
