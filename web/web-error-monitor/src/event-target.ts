import {hasOwn, isFunction} from 'yma-tool';
import {getFunctionName, restoreAll, RestoreFn, stub, wrap} from './util';

export interface EventTargetOptions {
    /**
     * Global constructor names whose prototypes get addEventListener wrapped.
     * Defaults to a Sentry-like set.
     */
    targets?: string[];
}

const DEFAULT_TARGETS = [
    'EventTarget',
    'Window',
    'Node',
    'XMLHttpRequest',
    'XMLHttpRequestEventTarget',
    'Worker',
    'SharedWorker',
    'WebSocket',
    'EventSource',
    'FileReader',
    'IDBRequest',
    'IDBDatabase',
    'IDBTransaction',
    'MessagePort',
    'BroadcastChannel',
];

let isInstalled = false;
const restores: RestoreFn[] = [];

function wrapEventTarget(targetName: string) {
    const ctor = (window as any)[targetName];
    const proto = ctor && ctor.prototype;
    // Only patch prototypes that own addEventListener to avoid double-wrapping
    // inherited methods (e.g. Window → EventTarget).
    if (!proto || !hasOwn(proto, 'addEventListener') || typeof proto.addEventListener !== 'function') {
        return;
    }

    restores.push(
        stub(proto, 'addEventListener', function (rawFn) {
            return function (
                this: EventTarget,
                type: string,
                listener: EventListenerOrEventListenerObject | null,
                options?: boolean | AddEventListenerOptions,
            ) {
                if (!listener) {
                    return rawFn.call(this, type, listener, options);
                }

                let wrappedListener: EventListenerOrEventListenerObject = listener;

                if (isFunction(listener)) {
                    wrappedListener = wrap(listener, {
                        mechanism: {
                            type: 'instrument',
                            handled: false,
                            data: {
                                target: targetName,
                                function: 'addEventListener',
                                handler: getFunctionName(listener),
                            },
                        },
                    });
                } else if (
                    typeof listener === 'object' &&
                    listener !== null &&
                    isFunction((listener as EventListenerObject).handleEvent)
                ) {
                    // Wrap without permanently mutating the shared listener object:
                    // register a thin adapter that calls the (possibly already wrapped) handleEvent.
                    const originalHandleEvent = (listener as EventListenerObject).handleEvent;
                    const wrappedHandleEvent = wrap(originalHandleEvent, {
                        mechanism: {
                            type: 'instrument',
                            handled: false,
                            data: {
                                target: targetName,
                                function: 'handleEvent',
                                handler: getFunctionName(originalHandleEvent),
                            },
                        },
                    });

                    wrappedListener = {
                        handleEvent: function (event: Event) {
                            return wrappedHandleEvent.call(listener, event);
                        },
                    };
                    // Keep reverse mapping so removeEventListener(original) works
                    try {
                        (listener as any).__wrapper__ = wrappedListener;
                    } catch (e) {
                        // ignore
                    }
                }

                return rawFn.call(this, type, wrappedListener, options);
            };
        }),
    );

    if (typeof proto.removeEventListener === 'function') {
        restores.push(
            stub(proto, 'removeEventListener', function (rawFn) {
                return function (
                    this: EventTarget,
                    type: string,
                    listener: EventListenerOrEventListenerObject | null,
                    options?: boolean | EventListenerOptions,
                ) {
                    if (!listener) {
                        return rawFn.call(this, type, listener, options);
                    }

                    let toRemove: any = listener;
                    try {
                        if ((listener as any).__wrapper__) {
                            toRemove = (listener as any).__wrapper__;
                        }
                    } catch (e) {
                        // ignore
                    }

                    // Try wrapped first, then original (idempotent remove)
                    rawFn.call(this, type, toRemove, options);
                    if (toRemove !== listener) {
                        rawFn.call(this, type, listener, options);
                    }
                };
            }),
        );
    }
}

export function install(options: EventTargetOptions = {}) {
    if (isInstalled) {
        return;
    }

    const targets =
        options.targets && options.targets.length ? options.targets : DEFAULT_TARGETS;

    for (let i = 0; i < targets.length; i++) {
        try {
            wrapEventTarget(targets[i]);
        } catch (e) {
            // ignore unsupported targets
        }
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
