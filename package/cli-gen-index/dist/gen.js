"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportContentType = exports.ExportFilename = exports.ExportContentTarget = exports.Filetype = exports.Tool = void 0;
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const util_1 = require("./util");
const create_1 = __importDefault(require("./create"));
var Tool;
(function (Tool) {
    Tool["COMPONENT"] = "component";
    Tool["UTIL"] = "util";
})(Tool = exports.Tool || (exports.Tool = {}));
var Filetype;
(function (Filetype) {
    Filetype["JS"] = "js";
    Filetype["TS"] = "ts";
    Filetype["VUE"] = "vue";
})(Filetype = exports.Filetype || (exports.Filetype = {}));
var ExportContentTarget;
(function (ExportContentTarget) {
    ExportContentTarget["MODULE"] = "module";
    ExportContentTarget["COMMONJS"] = "commonjs";
})(ExportContentTarget = exports.ExportContentTarget || (exports.ExportContentTarget = {}));
var ExportFilename;
(function (ExportFilename) {
    ExportFilename["MAIN"] = "main";
    ExportFilename["INDEX"] = "index";
    ExportFilename["SAME_NAME"] = "same-name";
})(ExportFilename = exports.ExportFilename || (exports.ExportFilename = {}));
var ExportContentType;
(function (ExportContentType) {
    ExportContentType["UNITE"] = "unite";
    ExportContentType["INDEPENDENT"] = "independent";
})(ExportContentType = exports.ExportContentType || (exports.ExportContentType = {}));
const defaults = {
    cwd: process.cwd(),
    tool: Tool.UTIL,
    filetype: Filetype.JS,
    exportContentTarget: ExportContentTarget.COMMONJS,
    exportFilename: ExportFilename.INDEX,
    exportContentType: ExportContentType.UNITE,
    ignore: '_',
};
function generate(dir, opts) {
    const options = Object.assign({}, defaults, opts || {});
    const basename = path_1.default.basename(dir);
    const filename = options.exportFilename === ExportFilename.SAME_NAME
        ? basename
        : options.exportFilename === ExportFilename.MAIN
            ? ExportFilename.MAIN
            : ExportFilename.INDEX;
    const filetype = options.filetype;
    const list = (0, util_1.findExportedFile)(dir, {
        ignore: [options.ignore].concat('_', filename + '.' + options.filetype),
        filetype: filetype,
    });
    const content = (0, create_1.default)(list, {
        tool: options.tool,
        exportContentTarget: options.exportContentTarget,
        exportContentType: options.exportContentType,
    });
    const filepath = path_1.default.resolve(dir, `${filename}.${options.filetype}`);
    fs_extra_1.default.writeFileSync(path_1.default.resolve(dir, filepath), content, 'utf-8');
}
exports.default = generate;
