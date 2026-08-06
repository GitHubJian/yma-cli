"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const html_webpack_plugin_1 = __importDefault(require("html-webpack-plugin"));
const get_asset_path_1 = __importDefault(require("../util/get-asset-path"));
const find_entry_1 = __importStar(require("../util/find-entry"));
function ensureRelative(outputDir, p) {
    if (path_1.default.isAbsolute(p)) {
        return path_1.default.relative(outputDir, p);
    }
    return p;
}
const isTiled = process.env.YMA_OUTPUT_TILED == 'true';
function default_1(api) {
    return __awaiter(this, void 0, void 0, function* () {
        api.chainWebpack((chain) => {
            const htmlPublicPath = api.projectOptions.htmlPublicPath || api.projectOptions.publicPath;
            const outputDir = api.resolve(api.projectOptions.outputDir);
            let filename;
            if (isTiled) {
                filename = `[name]${api.isProd && api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.js`;
            }
            else {
                filename = (0, get_asset_path_1.default)(`js/[name]${api.isProd && api.projectOptions.filenameHashing ? '.[contenthash:8]' : ''}.js`, api.projectOptions.assetsDir);
            }
            chain.output.filename(filename).chunkFilename(filename);
            const htmlOptions = {
                title: 'YMA CLI',
                inject: 'body',
            };
            const htmlPath = api.resolve('public/index.html');
            const defaultHtmlPath = path_1.default.resolve(__dirname, '../../public/default.html');
            let multiPageConfig = api.projectOptions.page;
            if (!multiPageConfig) {
                let entryType = find_entry_1.EntryType.PAGE;
                if (api.cliArgv.entry === 'spa') {
                    entryType = find_entry_1.EntryType.APP;
                }
                else if (api.cliArgv.entry === 'mpa') {
                    entryType = find_entry_1.EntryType.PAGE;
                }
                else if (api.cliArgv.entry === 'dll') {
                    entryType = find_entry_1.EntryType.EXPORT;
                }
                multiPageConfig = (0, find_entry_1.default)(api.context, entryType);
            }
            chain.entryPoints.clear();
            const pages = Object.keys(multiPageConfig);
            const normalizePageConfig = c => (typeof c === 'string' || Array.isArray(c) ? { entry: c } : c);
            pages.forEach(name => {
                const pageConfig = normalizePageConfig(multiPageConfig[name]);
                const { entry, template = `public/${name}.html`, filename = `${name}.html`, chunks = [name] } = pageConfig;
                const customHtmlOptions = {
                    publicPath: htmlPublicPath,
                };
                for (const key in pageConfig) {
                    if (!['entry', 'template', 'filename', 'chunks'].includes(key)) {
                        customHtmlOptions[key] = pageConfig[key];
                    }
                }
                const entries = Array.isArray(entry) ? entry : [entry];
                if (name === 'vendors') {
                    chain.entry(name).merge(entries);
                }
                else {
                    chain.entry(name).merge(entries.map((entry) => {
                        return api.resolve(entry);
                    }));
                }
                const hasDedicatedTemplate = fs_1.default.existsSync(api.resolve(template));
                const templatePath = hasDedicatedTemplate ? template : fs_1.default.existsSync(htmlPath) ? htmlPath : defaultHtmlPath;
                const pageHtmlOptions = Object.assign(Object.assign(Object.assign({}, htmlOptions), {
                    chunks,
                    template: templatePath,
                    filename: ensureRelative(outputDir, filename),
                    inject: 'body',
                    minify: {
                        collapseWhitespace: true,
                        keepClosingSlash: true,
                        removeComments: false,
                        removeRedundantAttributes: true,
                        removeScriptTypeAttributes: true,
                        removeStyleLinkTypeAttributes: true,
                        useShortDoctype: true,
                    },
                }), customHtmlOptions);
                chain.plugin(`html-${name}`).use(html_webpack_plugin_1.default, [pageHtmlOptions]);
            });
        });
    });
}
exports.default = default_1;
