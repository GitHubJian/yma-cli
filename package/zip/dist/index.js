"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const archiver_1 = __importDefault(require("archiver"));
const dayjs_1 = __importDefault(require("dayjs"));
const glob_1 = __importDefault(require("glob"));
const filesize_1 = __importDefault(require("./filesize"));
function slash(path) {
    const isExtendedLengthPath = path.startsWith('\\\\?\\');
    if (isExtendedLengthPath) {
        return path;
    }
    return path.replace(/\\/g, '/');
}
function zip({ foldername, others, ziptype, includes, timestamp, cwd }, callback) {
    console.log();
    console.log('[Zip] 正在压缩...\n');
    const tempfolder = 'output';
    // 移除 output-*.{zip} 文件
    const zips = glob_1.default.sync(path_1.default.resolve(cwd, `${tempfolder}-*.*`), {
        nodir: true,
        windowsPathsNoEscape: true,
    });
    for (let i = 0; i < zips.length; i++) {
        const z = zips[i];
        fs_extra_1.default.removeSync(z);
    }
    // 创建临时文件夹
    const dest = path_1.default.resolve(cwd, tempfolder);
    const src = path_1.default.resolve(cwd, foldername);
    fs_extra_1.default.ensureDirSync(dest);
    fs_extra_1.default.emptyDirSync(dest);
    const filelist = glob_1.default
        .sync(path_1.default.resolve(src, '**'), {
        nodir: true,
        windowsPathsNoEscape: true,
    })
        .filter(function (filepath) {
        const extname = path_1.default.extname(filepath);
        if (includes.length == 0 || includes.includes(extname)) {
            return true;
        }
        return false;
    });
    for (let i = 0; i < filelist.length; i++) {
        const srcFilepath = filelist[i];
        const relative = srcFilepath.replace(slash(src) + '/', '');
        const destFilepath = path_1.default.resolve(dest, relative);
        fs_extra_1.default.copySync(srcFilepath, destFilepath);
    }
    // 复制其他文件
    const doneFilepath = [];
    const notdoneFilepath = [];
    for (let i = 0; i < others.length; i++) {
        const other = others[i];
        const srcFilepath = path_1.default.resolve(cwd, other);
        // TODO src is folder
        const relative = path_1.default.basename(srcFilepath);
        const destFilepath = path_1.default.resolve(dest, relative);
        if (fs_1.default.existsSync(srcFilepath)) {
            fs_extra_1.default.copySync(srcFilepath, destFilepath);
            doneFilepath.push(slash(srcFilepath));
        }
        else {
            notdoneFilepath.push(slash(srcFilepath));
        }
    }
    console.log('[Zip] 复制文件：');
    console.log(filelist.concat(doneFilepath).join('\n'));
    console.log();
    if (notdoneFilepath.length > 0) {
        console.warn('[Zip] 未发现文件：');
        console.warn(notdoneFilepath.join('\n'));
    }
    //  创建临时文件夹
    const t = (0, dayjs_1.default)().format('MMDDHHmm');
    const zipfilepath = dest + (timestamp ? '-' + t : '') + '.' + ziptype;
    fs_extra_1.default.ensureFileSync(zipfilepath);
    const zipfilename = path_1.default.basename(zipfilepath);
    const output = fs_1.default.createWriteStream(zipfilepath);
    const archive = (0, archiver_1.default)(ziptype, {
        zlib: {
            level: 9,
        },
    });
    output.on('close', function () {
        fs_extra_1.default.removeSync(dest);
        const pointer = archive.pointer();
        const fz = (0, filesize_1.default)(pointer, {
            bits: true,
        });
        console.log('[Zip] 压缩完成：');
        console.log(`文件 ${zipfilename} (${slash(cwd)}) 共 ${fz}`);
        console.log();
        callback(null, {
            filesize: fz,
            pointer: pointer,
            filename: zipfilename,
        });
    });
    output.on('end', function () { });
    archive.on('warning', function (err) {
        if (err.code === 'ENOENT') {
            console.error(err);
        }
        callback(err, null);
    });
    archive.on('error', function (err) {
        callback(err, null);
    });
    archive.pipe(output);
    archive.directory(dest, false);
    archive.finalize();
}
exports.default = zip;
