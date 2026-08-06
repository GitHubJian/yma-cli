"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntryType = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const yma_shared_util_1 = require("yma-shared-util");
var EntryType;
(function (EntryType) {
    EntryType["PAGE"] = "page";
    EntryType["EXPORT"] = "export";
    EntryType["LIB"] = "lib";
    EntryType["APP"] = "app";
})(EntryType = exports.EntryType || (exports.EntryType = {}));
const INDEX_FILE_NAME_WITHOUT_EXT = 'index';
function findEntry(context, entryType) {
    const ts = (0, yma_shared_util_1.isTSRepo)(context);
    const ext = ts ? '.ts' : '.js';
    function findEntryFile(entriesSourcePath, entryFolderName) {
        const entryFileNameNoExt = INDEX_FILE_NAME_WITHOUT_EXT;
        const entryFolderPath = path_1.default.resolve(entriesSourcePath, entryFolderName);
        const entryFileBasename = entryFileNameNoExt + ext;
        const entryFilePath = path_1.default.resolve(entryFolderPath, entryFileBasename);
        if (fs_1.default.existsSync(entryFilePath) && fs_1.default.statSync(entryFilePath).isFile()) {
            return entryFilePath;
        }
        (0, yma_shared_util_1.error)(`EntryFile 文件[${entryFilePath}]不存在`, '[FindEntryFile]');
        (0, yma_shared_util_1.exit)(0);
    }
    if (!fs_1.default.existsSync(context)) {
        (0, yma_shared_util_1.error)(`context 目录[${context}]不存在.`, '[Find Entries]');
        (0, yma_shared_util_1.exit)(0);
    }
    const sourcePath = path_1.default.resolve(context, 'src');
    if (!fs_1.default.existsSync(sourcePath)) {
        (0, yma_shared_util_1.error)(`src 目录[${sourcePath}]不存在.`, '[Find Entries]');
        (0, yma_shared_util_1.exit)(0);
    }
    const entriesSourcePath = path_1.default.resolve(sourcePath, entryType);
    if (!fs_1.default.existsSync(entriesSourcePath)) {
        if (entryType === EntryType.LIB) {
            (0, yma_shared_util_1.warn)(`lib 目录[${entriesSourcePath}]不存在.`, '[Find Entries]');
            return {};
        }
        (0, yma_shared_util_1.error)(`entry 目录[${entriesSourcePath}]不存在.`, '[Find Entries]');
        (0, yma_shared_util_1.exit)(0);
    }
    if (entryType === EntryType.APP) {
        const entryFilePath = `./${INDEX_FILE_NAME_WITHOUT_EXT}${ext}`;
        const entryPath = path_1.default.relative(context, entryFilePath);
        return {
            app: entryPath,
        };
    }
    const entryFolderNameList = fs_1.default.readdirSync(entriesSourcePath).filter(entryName => !entryName.startsWith('.'));
    const entries = {};
    entryFolderNameList.forEach(entryFolderName => {
        const entryFilePath = findEntryFile(entriesSourcePath, entryFolderName);
        entries[entryFolderName] = entryFilePath;
    });
    return entries;
}
exports.default = findEntry;
