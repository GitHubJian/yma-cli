"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function isAbsoluteUrl(url) {
    return /^([a-z][a-z\d\+\-\.]*:)?\/\//i.test(url);
}
exports.default = isAbsoluteUrl;
