"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const lodash_uniqby_1 = __importDefault(require("lodash.uniqby"));
const lodash_compact_1 = __importDefault(require("lodash.compact"));
const webpack_1 = require("webpack");
function resolvePkg(context) {
    if (fs_1.default.existsSync(path_1.default.join(context, 'package.json'))) {
        const content = fs_1.default.readFileSync(path_1.default.join(context, 'package.json'), 'utf-8');
        const json = JSON.parse(content);
        return json;
    }
    return null;
}
function extractUniqueModules(compilation) {
    const modules = compilation.modules || [];
    const names = modules.map((m) => m === null || m === void 0 ? void 0 : m.nameForCondition);
    return (0, lodash_uniqby_1.default)((0, lodash_compact_1.default)(names));
}
function parseName(name) {
    const nodeModulesStr = path_1.default.join('node_modules', path_1.default.sep);
    const lastIndex = name.lastIndexOf(nodeModulesStr);
    if (lastIndex < 0) {
        return null;
    }
    const pathPrefix = name.slice(0, lastIndex + nodeModulesStr.length);
    const segments = name.slice(pathPrefix.length).split(path_1.default.sep);
    const packageName = segments[0].startsWith('@') ? path_1.default.join(segments[0], path_1.default.sep, segments[1]) : segments[0];
    return {
        name: packageName,
        path: pathPrefix + packageName,
    };
}
function versionOfPackage(location) {
    try {
        const packageConfig = resolvePkg(location);
        return packageConfig.version;
    }
    catch (_a) {
        return 'unknown';
    }
}
function importDefault(mod) {
    return mod && mod.__esModule ? mod.default : mod;
}
class LegalDepsWebpackPlugin {
    // TODO 支持 url
    constructor(config) {
        this.config = [];
        if (typeof config === 'string') {
            config = importDefault(require(config));
        }
        const keys = Object.keys(config);
        keys.forEach(k => {
            const value = config[k];
            this.config.push({
                name: k,
                version: value,
            });
        });
    }
    apply(compiler) {
        const config = this.config;
        compiler.hooks.afterCompile.tap('LegalDepsWebpackPlugin', compilation => {
            const stats = new webpack_1.Stats(compilation);
            const names = extractUniqueModules(stats.toJson());
            const errors = [];
            const occurrences = names.reduce((occurrences, current) => {
                const info = parseName(current);
                if (!info) {
                    return occurrences;
                }
                if (occurrences.has(info.name)) {
                    occurrences.get(info.name).add(info.path);
                }
                else {
                    occurrences.set(info.name, new Set([info.path]));
                }
                return occurrences;
            }, new Map());
            for (const [name, paths] of occurrences.entries()) {
                const currentConfig = config.find(function (c) {
                    return c.name === name;
                });
                const expectedVersion = currentConfig === null || currentConfig === void 0 ? void 0 : currentConfig.version;
                if (expectedVersion && paths.size > 0) {
                    if (paths.size > 1) {
                        const locations = [...paths].map(location => {
                            const version = versionOfPackage(location);
                            return `     at ${location} (v${version})`;
                        });
                        errors.push([
                            `Found duplicate package ${name}\n${locations.join('\n')}`,
                            '[Duplicate Package]',
                        ]);
                    }
                    else {
                        const location = [...paths][0];
                        const version = versionOfPackage(location);
                        if (version !== expectedVersion) {
                            errors.push([
                                `Found invalid package ${name}@${version}(expected ${expectedVersion}) ${location}`,
                                '[Version Control]',
                            ]);
                        }
                    }
                }
            }
            if (errors.length > 0) {
                errors.forEach(function ([msg]) {
                    compilation.errors.push(new webpack_1.WebpackError(msg));
                });
            }
        });
    }
}
exports.default = LegalDepsWebpackPlugin;
