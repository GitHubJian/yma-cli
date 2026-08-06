"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Configure = void 0;
const module_1 = __importDefault(require("module"));
const path_1 = __importDefault(require("path"));
const yma_shared_util_1 = require("yma-shared-util");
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
function resolveModule(request, context) {
    let resolvedPath;
    try {
        resolvedPath = createRequire(path_1.default.resolve(context, 'package.json')).resolve(request);
    }
    catch (e) {
        // 从全局去查找
        // resolvedPath = resolve(request, {paths: [context]});
        resolvedPath = resolve(request);
    }
    return resolvedPath;
}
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
            const mod = require(resolvedPath); // eslint-disable-line @typescript-eslint/no-require-imports
            return importDefault(mod);
        }
        throw new Error(`not found module path(${request}) at context(${context})`);
    }
}
function isNonNullObject(x) {
    return typeof x === 'object' && x !== null;
}
class Configure {
    constructor(props, context) {
        this.props = props;
        this.context = context;
    }
    load(filename, context) {
        var _a;
        this.context = context || this.context;
        const filepath = path_1.default.resolve(this.context, filename);
        const configData = loadModule(filepath, this.context);
        const configDatas = this.create(configData, this.context);
        const flatDatas = [];
        configDatas.forEach(configData => {
            flatDatas.push(...this.translate(configData));
        });
        const data = this.createData(flatDatas);
        const plugins = Object.entries(data.plugins).map(function ([key, value]) {
            return value;
        });
        const result = Object.assign(Object.assign({}, data), { plugins });
        if (((_a = result.plugins) === null || _a === void 0 ? void 0 : _a.length) === 0) {
            delete result.plugins;
        }
        return result;
    }
    createData(flatDatas) {
        const data = {
            plugins: {},
        };
        for (const flatData of flatDatas) {
            this.mergeProps(data, flatData);
            this.mergePlugins(data.plugins, flatData.plugins);
        }
        return data;
    }
    mergeProps(target, source) {
        for (const prop of this.props) {
            if (prop === '__proto__') {
                continue;
            }
            if (source[prop] !== undefined) {
                target[prop] = source[prop];
            }
        }
    }
    mergePlugins(target, source) {
        if (!isNonNullObject(source)) {
            return;
        }
        for (const key of Object.keys(source)) {
            if (key === '__proto__') {
                continue;
            }
            const sourceValue = source[key];
            target[key] = sourceValue;
        }
    }
    create(configData, context) {
        const elements = this.normalize(configData, context);
        return [...elements];
    }
    normalize(configData, context) {
        return this.normalizeData(configData, context);
    }
    *normalizeData(configData, context) {
        const preset = configData.presets || [];
        const presetList = Array.isArray(preset) ? preset : [preset];
        for (const presetName of presetList.filter(Boolean)) {
            yield* this.loadPreset(presetName, context);
        }
        const pluginList = configData.plugins;
        const plugins = pluginList && this.loadPlugins(pluginList, context);
        const config = {};
        this.mergeProps(config, configData);
        config.plugins = plugins;
        yield config;
    }
    loadPreset(name, context) {
        try {
            const filepath = resolveModule(name, context);
            return this.loadData(filepath, context);
        }
        catch (e) {
            console.error(`[Config Inheriter]: Not Found Module (${name})`);
            console.error(e);
            throw e;
        }
    }
    loadPlugins(pairs, context) {
        return pairs.reduce((map, pair) => {
            const plugin = this.loadPlugin(pair, context);
            map[plugin.resourcePath] = plugin;
            return map;
        }, {});
    }
    loadPlugin(pair, context) {
        let name;
        let options;
        let value = pair;
        if (Array.isArray(value)) {
            if (value.length === 3) {
                [value, options, name] = value;
            }
            else {
                [value, options] = value;
            }
        }
        let filepath = null;
        const request = value;
        try {
            filepath = resolveModule(request, context);
            return {
                request: request,
                resourcePath: filepath,
                options: options,
            };
        }
        catch (e) {
            (0, yma_shared_util_1.error)(`Not Found Plugin(${request})`, 'YMA Inheriter');
            throw e;
        }
    }
    loadData(filepath, context) {
        const ctx = path_1.default.dirname(filepath);
        return this.normalize(loadModule(filepath, context), ctx);
    }
    translate(data) {
        const configs = [];
        const flatData = {};
        for (const prop of this.props) {
            if (prop in data && typeof data[prop] !== 'undefined') {
                flatData[prop] = data[prop];
            }
        }
        if (data.plugins && typeof data.plugins === 'object') {
            flatData.plugins = {};
            for (const pluginName of Object.keys(data.plugins)) {
                flatData.plugins[pluginName] = data.plugins[pluginName];
            }
        }
        if (Object.keys(flatData).length > 0) {
            configs.push(flatData);
        }
        return configs;
    }
}
exports.Configure = Configure;
function inherite(filename, options = {}) {
    const context = options.context || process.cwd();
    const props = options.props || [];
    const configure = new Configure(props, context);
    const data = configure.load(filename, context);
    return data;
}
exports.default = inherite;
