"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearModule = exports.loadModule = exports.resolveModule = exports.clearRequireCache = void 0;
const module_1 = __importDefault(require("module"));
const path_1 = __importDefault(require("path"));
const createRequire = module_1.default.createRequire;
const resolve = require.resolve;
function clearRequireCache(id, map = new Map()) {
    const module = require.cache[id];
    if (module) {
        map.set(id, true);
        module.children.forEach(child => {
            if (!map.get(child.id)) {
                clearRequireCache(child.id, map);
            }
        });
        delete require.cache[id];
    }
}
exports.clearRequireCache = clearRequireCache;
function resolveModule(request, context) {
    let resolvedPath;
    try {
        resolvedPath = createRequire(path_1.default.resolve(context, 'package.json')).resolve(request);
    }
    catch (e) {
        resolvedPath = resolve(request, { paths: [context] });
    }
    return resolvedPath;
}
exports.resolveModule = resolveModule;
function importDefault(mod) {
    return mod && mod.__esModule ? mod.default : mod;
}
function loadModule(request, context, force = false) {
    try {
        const mod = createRequire(path_1.default.resolve(context, 'package.json'))(request);
        return importDefault(mod);
    }
    catch (e) {
        const resolvedPath = resolveModule(request, context);
        if (resolvedPath) {
            if (force) {
                clearRequireCache(resolvedPath);
            }
            const mod = require(resolvedPath);
            return importDefault(mod);
        }
    }
}
exports.loadModule = loadModule;
function clearModule(request, context) {
    const resolvedPath = resolveModule(request, context);
    if (resolvedPath) {
        clearRequireCache(resolvedPath);
    }
}
exports.clearModule = clearModule;
