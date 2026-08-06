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
const koa_1 = __importDefault(require("koa"));
const ip_1 = __importDefault(require("ip"));
const portfinder_1 = __importDefault(require("portfinder"));
const yma_shared_util_1 = require("yma-shared-util");
const asset_1 = __importDefault(require("./middleware/asset"));
// import imagePlaceholderMiddleware from './middleware/image-placeholder';
const host = ip_1.default.address();
function start(config) {
    return __awaiter(this, void 0, void 0, function* () {
        const options = Object.assign({}, {
            folder: process.cwd(),
            port: 8421,
        }, config);
        portfinder_1.default.basePort = +options.port;
        const port = yield portfinder_1.default.getPortPromise();
        const app = new koa_1.default();
        // app.use(imagePlaceholderMiddleware());
        app.use((0, asset_1.default)(options));
        app.listen(port, function () {
            const localUrl = `http://localhost:${port}`;
            const networkUrl = `http://${host}:${port}`;
            console.log();
            console.log('Service running at:');
            console.log(`- Local:   ${yma_shared_util_1.chalk.cyan(localUrl)}`);
            console.log(`- Network: ${yma_shared_util_1.chalk.cyan(networkUrl)}`);
        });
    });
}
exports.default = start;
