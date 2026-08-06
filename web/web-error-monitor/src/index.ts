import * as onerror from './onerror';
import * as unhandledrejection from './unhandledrejection';
import * as errorEvent from './error-event';
import * as jank from './jank';
import * as crash from './crash';
import * as xhr from './xhr';
import * as fetchInstrument from './fetch';
import * as timer from './timer';
import * as eventTarget from './event-target';
import * as iframe from './iframe';
import * as consoleInstrument from './console';
import {
    captureException,
    getLastCapturedEvent,
    getLastCapturedException,
    ignoreNextOnError,
    shouldIgnoreOnError,
} from './capture';
import {captureBreadcrumb, getBreadcrumbs} from './breadcrumb';
import {wrap} from './util';
import type {JankOptions} from './jank';
import type {CrashOptions} from './crash';
import type {XhrOptions} from './xhr';
import type {FetchOptions} from './fetch';
import type {EventTargetOptions} from './event-target';
import type {IframeOptions} from './iframe';

export {
    captureException,
    getLastCapturedEvent,
    getLastCapturedException,
    ignoreNextOnError,
    shouldIgnoreOnError,
    captureBreadcrumb,
    getBreadcrumbs,
    wrap,
};

export {getUnhandledRejectionError} from './unhandledrejection';
export type {JankOptions, CrashOptions, XhrOptions, FetchOptions, EventTargetOptions, IframeOptions};

let isInstalled = false;
const installed: Array<{uninstall: () => void}> = [];

export interface InstallOptions {
    onerror?: boolean;
    onunhandledrejection?: boolean;
    errorEvent?: boolean;
    jank?: boolean | JankOptions;
    crash?: boolean | CrashOptions;
    xhr?: boolean | XhrOptions;
    fetch?: boolean | FetchOptions;
    timer?: boolean;
    eventTarget?: boolean | EventTargetOptions;
    iframe?: boolean | IframeOptions;
    /** console.* → breadcrumbs */
    console?: boolean;
}

function normalizeOptions<T extends object>(
    value: boolean | T | undefined,
    defaultEnabled: boolean,
): false | T {
    if (value === false) {
        return false;
    }
    if (value === true || value === undefined) {
        return defaultEnabled ? ({} as T) : false;
    }
    return value;
}

function enable(mod: {install: (opts?: any) => void; uninstall: () => void}, opts?: object | false) {
    if (opts === false) {
        return;
    }
    mod.install(opts || {});
    installed.push(mod);
}

/**
 * Bootstrap error monitor.
 * Order matters: jank captures native rAF before timer wrapping.
 */
export function install(options: InstallOptions = {}) {
    if (isInstalled) {
        return;
    }

    Error.stackTraceLimit = 50;

    if (options.onerror !== false) {
        enable(onerror);
    }
    if (options.onunhandledrejection !== false) {
        enable(unhandledrejection);
    }
    if (options.errorEvent !== false) {
        enable(errorEvent);
    }

    // jank before timer so FPS can bind native rAF at module load + install
    const jankOpts = normalizeOptions<JankOptions>(options.jank, true);
    if (jankOpts) {
        enable(jank, jankOpts);
    }

    if (options.timer !== false) {
        enable(timer);
    }

    const eventTargetOpts = normalizeOptions<EventTargetOptions>(options.eventTarget, true);
    if (eventTargetOpts) {
        enable(eventTarget, eventTargetOpts);
    }

    const crashOpts = normalizeOptions<CrashOptions>(options.crash, true);
    if (crashOpts) {
        enable(crash, crashOpts);
    }

    const xhrOpts = normalizeOptions<XhrOptions>(options.xhr, true);
    if (xhrOpts) {
        enable(xhr, xhrOpts);
    }

    const fetchOpts = normalizeOptions<FetchOptions>(options.fetch, true);
    if (fetchOpts) {
        enable(fetchInstrument, fetchOpts);
    }

    const iframeOpts = normalizeOptions<IframeOptions>(options.iframe, true);
    if (iframeOpts) {
        enable(iframe, iframeOpts);
    }

    if (options.console) {
        enable(consoleInstrument);
    }

    isInstalled = true;
}

export function uninstall() {
    if (!isInstalled) {
        return;
    }

    // Reverse uninstall order
    while (installed.length) {
        const mod = installed.pop();
        if (mod) {
            try {
                mod.uninstall();
            } catch (e) {
                // ignore
            }
        }
    }

    isInstalled = false;
}

export default {
    install,
    uninstall,
    captureException,
    wrap,
    captureBreadcrumb,
    getBreadcrumbs,
    getLastCapturedEvent,
};
