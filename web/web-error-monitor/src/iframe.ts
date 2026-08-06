import {captureException, shouldIgnoreOnError} from './capture';
import {getUnhandledRejectionError} from './unhandledrejection';

export interface IframeOptions {
    /** Watch dynamically inserted iframes via MutationObserver. Default true. */
    observe?: boolean;
}

const HOOKED = '__em_iframe_hooked__';
const LOAD_HANDLER = '__em_iframe_load__';
const RAW_ONERROR = '__em_iframe_raw_onerror__';
const RAW_ONREJECTION = '__em_iframe_raw_onrejection__';

let isInstalled = false;
let observer: MutationObserver | null = null;
let onDomReady: (() => void) | null = null;
const hookedIframes = new Set<HTMLIFrameElement>();

function isSameOrigin(win: Window): boolean {
    try {
        void win.document;
        return true;
    } catch (e) {
        return false;
    }
}

function hookIframeWindow(win: Window, src?: string) {
    if (!win || !isSameOrigin(win)) {
        return;
    }

    const frameSrc = src || '';

    // Re-hook on every load: navigation resets contentWindow handlers.
    // Skip only if our marker is still present on the current handler.
    try {
        if (!(win.onerror as any)?.__em__) {
            const rawOnError = win.onerror;
            (win as any)[RAW_ONERROR] = rawOnError;
            win.onerror = function (
                msg: string | Event,
                url?: string,
                line?: number,
                column?: number,
                error?: Error,
            ): boolean {
                if (!shouldIgnoreOnError()) {
                    captureException(error || msg, {
                        url,
                        line,
                        column,
                        mechanism: {
                            handled: false,
                            type: 'iframe.onerror',
                            data: {src: frameSrc},
                        },
                    });
                }

                if (rawOnError) {
                    // eslint-disable-next-line prefer-rest-params
                    return rawOnError.apply(this, arguments as any) as boolean;
                }
                return false;
            };
            (win.onerror as any).__em__ = true;
        }
    } catch (e) {
        // ignore
    }

    try {
        if (!(win.onunhandledrejection as any)?.__em__) {
            const rawOnUnhandled = win.onunhandledrejection;
            (win as any)[RAW_ONREJECTION] = rawOnUnhandled;
            win.onunhandledrejection = function (event: PromiseRejectionEvent): boolean {
                if (!shouldIgnoreOnError()) {
                    captureException(getUnhandledRejectionError(event), {
                        mechanism: {
                            handled: false,
                            type: 'iframe.onunhandledrejection',
                            data: {src: frameSrc},
                        },
                    });
                }

                if (rawOnUnhandled) {
                    // eslint-disable-next-line prefer-rest-params
                    return rawOnUnhandled.apply(this, arguments as any) as boolean;
                }
                return true;
            };
            (win.onunhandledrejection as any).__em__ = true;
        }
    } catch (e) {
        // ignore
    }
}

function unhookIframeElement(iframe: HTMLIFrameElement) {
    const loadHandler = (iframe as any)[LOAD_HANDLER];
    if (loadHandler) {
        iframe.removeEventListener('load', loadHandler);
        (iframe as any)[LOAD_HANDLER] = null;
    }

    try {
        const win = iframe.contentWindow;
        if (win && isSameOrigin(win)) {
            if ((win.onerror as any)?.__em__) {
                win.onerror = (win as any)[RAW_ONERROR] || null;
            }
            if ((win.onunhandledrejection as any)?.__em__) {
                win.onunhandledrejection = (win as any)[RAW_ONREJECTION] || null;
            }
        }
    } catch (e) {
        // ignore
    }

    (iframe as any)[HOOKED] = false;
    hookedIframes.delete(iframe);
}

function hookIframeElement(iframe: HTMLIFrameElement) {
    if (!iframe) {
        return;
    }

    const tryHook = function () {
        try {
            const win = iframe.contentWindow;
            if (win) {
                hookIframeWindow(win, iframe.src || '');
            }
        } catch (e) {
            // cross-origin or not ready
        }
    };

    if (!(iframe as any)[HOOKED]) {
        (iframe as any)[HOOKED] = true;
        (iframe as any)[LOAD_HANDLER] = tryHook;
        iframe.addEventListener('load', tryHook);
        hookedIframes.add(iframe);
    }

    tryHook();
}

function scanExistingIframes(root: Document | Element = document) {
    const list = root.querySelectorAll ? root.querySelectorAll('iframe') : [];
    for (let i = 0; i < list.length; i++) {
        hookIframeElement(list[i] as HTMLIFrameElement);
    }
}

function installObserver() {
    if (typeof MutationObserver === 'undefined' || !document.documentElement) {
        return;
    }

    observer = new MutationObserver(function (mutations) {
        for (let i = 0; i < mutations.length; i++) {
            const nodes = mutations[i].addedNodes;
            for (let j = 0; j < nodes.length; j++) {
                const node = nodes[j];
                if (!node || node.nodeType !== 1) {
                    continue;
                }
                const el = node as Element;
                if (el.tagName === 'IFRAME') {
                    hookIframeElement(el as HTMLIFrameElement);
                } else if (typeof (el as any).getElementsByTagName === 'function') {
                    // Cheaper than querySelectorAll for large subtrees
                    const frames = (el as any).getElementsByTagName('iframe');
                    for (let k = 0; k < frames.length; k++) {
                        hookIframeElement(frames[k]);
                    }
                }
            }
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
    });
}

export function install(options: IframeOptions = {}) {
    if (isInstalled) {
        return;
    }

    const enableObserve = options.observe !== false;

    if (document.readyState === 'loading') {
        onDomReady = function () {
            scanExistingIframes();
            onDomReady = null;
        };
        document.addEventListener('DOMContentLoaded', onDomReady);
    } else {
        scanExistingIframes();
    }

    if (enableObserve) {
        installObserver();
    }

    isInstalled = true;
}

export function uninstall() {
    if (!isInstalled) {
        return;
    }

    if (observer) {
        observer.disconnect();
        observer = null;
    }

    if (onDomReady) {
        document.removeEventListener('DOMContentLoaded', onDomReady);
        onDomReady = null;
    }

    hookedIframes.forEach(function (iframe) {
        unhookIframeElement(iframe);
    });
    hookedIframes.clear();

    isInstalled = false;
}
