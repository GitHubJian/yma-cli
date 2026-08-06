"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const koa_send_1 = __importDefault(require("koa-send"));
function assetMiddleware(config) {
    let maxage = 365 * 24 * 60 * 60 * 1000; // one year
    let folder = config.folder;
    return function (ctx, next) {
        return __awaiter(this, void 0, void 0, function* () {
            let reqPath = ctx.path;
            if (reqPath === '/') {
                reqPath = '/index.html';
            }
            let filePath = path_1.default.resolve(folder, `.${reqPath}`);
            let exists = yield fs_extra_1.default.pathExists(filePath);
            let result;
            if (exists) {
                result = yield (0, koa_send_1.default)(ctx, reqPath, {
                    root: folder,
                    maxage,
                    setHeaders: function (res, path, stats) {
                        res.setHeader('Author', 'yma-static-server');
                        res.setHeader('Cache-Control', 'max-age=0,must-revalidate');
                    },
                });
            }
            if (!result) {
                ctx.status = 404;
                ctx.body = `404 | Not Found | ${ctx.path}`;
            }
        });
    };
}
exports.default = assetMiddleware;
