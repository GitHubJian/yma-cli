import {isPrimitive} from 'yma-tool';
import {captureException, isAlreadyCaptured, shouldIgnoreOnError} from './capture';

let isInstalled = false;
let rawOnUnhandledRejection: OnUnhandledRejection | null = null;

type OnUnhandledRejection = ((this: WindowEventHandlers, ev: PromiseRejectionEvent) => any) | null;

/**
 * Dig the rejection reason out of PromiseRejectionEvent (or CustomEvent shims
 * from browser extensions) — mirrors Sentry `_getUnhandledRejectionError`.
 */
export function getUnhandledRejectionError(error: unknown): unknown {
    if (isPrimitive(error)) {
        return error;
    }

    try {
        // PromiseRejectionEvent.reason
        if (error && typeof error === 'object' && 'reason' in (error as object)) {
            return (error as {reason: unknown}).reason;
        }

        // Some extensions cast PRE to CustomEvent and move reason into detail
        if (
            error &&
            typeof error === 'object' &&
            'detail' in (error as object) &&
            (error as {detail: unknown}).detail &&
            typeof (error as {detail: unknown}).detail === 'object' &&
            'reason' in ((error as {detail: object}).detail as object)
        ) {
            return ((error as {detail: {reason: unknown}}).detail).reason;
        }
    } catch (e) {
        // ignore
    }

    return error;
}

/**
 * Install window.onunhandledrejection following Sentry GlobalHandlers:
 * - Patch onunhandledrejection (not addEventListener) for loader consistency
 * - Extract reason from PromiseRejectionEvent / CustomEvent.detail
 * - Capture with mechanism handled:false, type:onunhandledrejection
 * - Chain the previous handler; return true when none (Sentry behavior)
 */
export function install() {
    if (isInstalled) {
        return;
    }

    rawOnUnhandledRejection = window.onunhandledrejection;

    // Note: same rationale as Sentry — use window.onunhandledrejection rather
    // than addEventListener('unhandledrejection') for loader-script buffering.
    window.onunhandledrejection = function (e: PromiseRejectionEvent): boolean {
        if (!shouldIgnoreOnError()) {
            const error = getUnhandledRejectionError(e);

            if (!isAlreadyCaptured(error)) {
                captureException(error, {
                    mechanism: {
                        handled: false,
                        type: 'onunhandledrejection',
                    },
                });
            }
        }

        if (rawOnUnhandledRejection) {
            // eslint-disable-next-line prefer-rest-params
            return rawOnUnhandledRejection.apply(this, arguments as any) as boolean;
        }

        // Sentry returns true here (unlike onerror which returns false)
        return true;
    };

    (window.onunhandledrejection as any).__em__ = true;
    isInstalled = true;
}

export function uninstall() {
    if (!isInstalled) {
        return;
    }

    window.onunhandledrejection = rawOnUnhandledRejection;
    rawOnUnhandledRejection = null;
    isInstalled = false;
}
