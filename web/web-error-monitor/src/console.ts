import {toArray} from 'yma-tool';
import {captureBreadcrumb} from './breadcrumb';
import {restoreAll, RestoreFn, stub} from './util';

const LEVELS = ['debug', 'info', 'warn', 'error', 'log', 'assert'] as const;

let isInstalled = false;
const restores: RestoreFn[] = [];

/**
 * Capture console output as breadcrumbs (not exceptions).
 */
export function install() {
    if (isInstalled || typeof console === 'undefined') {
        return;
    }

    for (let i = 0; i < LEVELS.length; i++) {
        const level = LEVELS[i];
        if (typeof (console as any)[level] !== 'function') {
            continue;
        }

        restores.push(
            stub(console as any, level, function (rawFn) {
                return function () {
                    const args = toArray(arguments);
                    captureBreadcrumb({
                        message: args.length === 1 ? args[0] : args,
                        level: level === 'assert' ? 'error' : level,
                        category: 'console',
                    });
                    return rawFn.apply(console, args);
                };
            }),
        );
    }

    isInstalled = true;
}

export function uninstall() {
    if (!isInstalled) {
        return;
    }

    restoreAll(restores);
    isInstalled = false;
}
