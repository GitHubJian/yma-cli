import {isFunction, toArray} from 'yma-tool';
import {getFunctionName, restoreAll, RestoreFn, stub, wrap} from './util';

let isInstalled = false;
const restores: RestoreFn[] = [];

function wrapTimerCallback(handler: unknown, name: string) {
    if (!isFunction(handler)) {
        return handler;
    }

    return wrap(handler, {
        mechanism: {
            type: 'instrument',
            handled: false,
            data: {
                function: name,
                handler: getFunctionName(handler),
            },
        },
    });
}

/**
 * Wrap setTimeout / setInterval / requestAnimationFrame callbacks in try/catch
 * (Sentry browserApiErrorsIntegration).
 */
export function install() {
    if (isInstalled) {
        return;
    }

    restores.push(
        stub(window, 'setTimeout', function (rawFn) {
            return function (this: Window) {
                const args = toArray(arguments) as [handler: TimerHandler, timeout?: number];
                args[0] = wrapTimerCallback(args[0], 'setTimeout') as TimerHandler;

                if (rawFn.apply) {
                    return rawFn.apply(this, args);
                }
                return (rawFn as Function)(args[0], args[1] || 0);
            };
        }),
    );

    restores.push(
        stub(window, 'setInterval', function (rawFn) {
            return function (this: Window) {
                const args = toArray(arguments) as [handler: TimerHandler, timeout?: number];
                args[0] = wrapTimerCallback(args[0], 'setInterval') as TimerHandler;

                if (rawFn.apply) {
                    return rawFn.apply(this, args);
                }
                return (rawFn as Function)(args[0], args[1] || 0);
            };
        }),
    );

    if (typeof window.requestAnimationFrame === 'function') {
        restores.push(
            stub(window, 'requestAnimationFrame', function (rawFn) {
                return function (callback: FrameRequestCallback) {
                    return rawFn(
                        wrapTimerCallback(callback, 'requestAnimationFrame') as FrameRequestCallback,
                    );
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
