"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.error = exports.warn = exports.done = exports.info = exports.log = void 0;
const chalk_1 = __importDefault(require("chalk"));
const strip_ansi_1 = __importDefault(require("./strip-ansi"));
const format = (label, msg) => {
    return msg
        .split('\n')
        .map((line, i) => {
        return i === 0 ? `${label} ${line}` : line.padStart((0, strip_ansi_1.default)(label).length);
    })
        .join('\n');
};
const chalkTag = function (msg) {
    return chalk_1.default.bgBlackBright.white.dim(` ${msg} `);
};
function log(msg = '', tag = '') {
    tag ? console.log(format(chalkTag(tag), msg)) : console.log(msg);
}
exports.log = log;
function info(msg, tag = '') {
    console.log(format(chalk_1.default.bgBlue.black(' INFO ') + (tag ? chalkTag(tag) : ''), msg));
}
exports.info = info;
function done(msg, tag = '') {
    console.log(format(chalk_1.default.bgGreen.black(' DONE ') + (tag ? chalkTag(tag) : ''), msg));
}
exports.done = done;
function warn(msg, tag = '') {
    console.warn(format(chalk_1.default.bgYellow.black(' WARN ') + (tag ? chalkTag(tag) : ''), chalk_1.default.yellow(msg)));
}
exports.warn = warn;
function error(msg, tag = '') {
    console.error(format(chalk_1.default.bgRed(' ERROR ') + (tag ? chalkTag(tag) : ''), chalk_1.default.red(msg)));
    if (msg instanceof Error) {
        console.error(msg.stack);
    }
}
exports.error = error;
