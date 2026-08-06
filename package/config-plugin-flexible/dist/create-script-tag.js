"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const uglify_js_1 = __importDefault(require("uglify-js"));
const FLEXIBLE_FILE_PATH = path_1.default.resolve(__dirname, '../public', 'flexible.js');
function createScriptTag(isUglify) {
    let content = fs_1.default.readFileSync(FLEXIBLE_FILE_PATH, 'utf-8');
    if (isUglify) {
        content = uglify_js_1.default.minify(content).code;
    }
    return `<script>${content}</script>`;
}
exports.default = createScriptTag;
