import {
    captureException,
    shouldIgnoreOnError,
} from './capture';

let isInstalled = false;
let rawOnError: OnErrorEventHandler | null = null;

/**
 * Install window.onerror following Sentry GlobalHandlers / instrumentError:
 * - Patch window.onerror (not addEventListener) for loader-script consistency
 * - Capture with mechanism handled:false, type:onerror
 * - Prefer Error object; fall back to message string
 * - Pass url/line/column so capture can synthesize an initial frame
 * - Chain the previous handler; return false when none
 */
export function install() {
    if (isInstalled) {
        return;
    }

    rawOnError = window.onerror;

    // Note: same rationale as Sentry — use window.onerror rather than
    // window.addEventListener('error') so buffered loader errors stay consistent.
    window.onerror = function (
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
                    type: 'onerror',
                },
            });
        }

        if (rawOnError) {
            // eslint-disable-next-line prefer-rest-params
            return rawOnError.apply(this, arguments as any) as boolean;
        }

        return false;
    };

    (window.onerror as any).__em__ = true;
    isInstalled = true;
}

export function uninstall() {
    if (!isInstalled) {
        return;
    }

    window.onerror = rawOnError;
    rawOnError = null;
    isInstalled = false;
}
