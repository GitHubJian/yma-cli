"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function resolveClientEnv(options, raw) {
    const env = {
        BASE_URL: '',
    };
    Object.keys(process.env).forEach(key => {
        if (key.startsWith('YMA_') || key === 'NODE_ENV') {
            env[key] = process.env[key];
        }
    });
    env.BASE_URL = options.publicPath;
    if (raw) {
        return env;
    }
    for (const key in env) {
        if (env[key]) {
            env[key] = JSON.stringify(env[key]);
        }
    }
    return {
        'process.env': env,
    };
}
exports.default = resolveClientEnv;
