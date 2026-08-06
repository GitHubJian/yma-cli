import {
    isDOMError,
    isDOMException,
    isError,
    isErrorEvent,
    isPrimitive,
    isString,
} from 'yma-tool';
import {getLocationHref} from './env';

const UNKNOWN_FUNCTION = '?';

export interface Mechanism {
    type: string;
    handled?: boolean;
    data?: Record<string, any>;
}

export type CaptureLevel = 'fatal' | 'error' | 'warning' | 'info';

export interface CaptureOptions {
    mechanism?: Mechanism;
    level?: CaptureLevel;
    url?: string;
    line?: number;
    column?: number;
    [key: string]: any;
}

export interface ExceptionFrame {
    filename?: string;
    function?: string;
    lineno?: number | null;
    colno?: number | null;
    in_app?: boolean;
}

export interface CapturedExceptionValue {
    type?: string;
    value?: string;
    stacktrace?: {
        frames: ExceptionFrame[];
    };
    mechanism?: Mechanism;
}

export interface CapturedEvent {
    level: CaptureLevel;
    exception: {
        values: CapturedExceptionValue[];
    };
    originalException?: unknown;
}

let ignoreOnError = 0;
let lastCapturedException: unknown = null;
let lastCapturedEvent: CapturedEvent | null = null;

export function ignoreNextOnError(): void {
    ignoreOnError += 1;
    setTimeout(function () {
        ignoreOnError -= 1;
    });
}

export function shouldIgnoreOnError(): boolean {
    return ignoreOnError > 0;
}

/**
 * Mirrors Sentry `_enhanceEventWithInitialFrame`:
 * when there is no stacktrace, synthesize one frame from onerror's url/line/column.
 */
export function enhanceEventWithInitialFrame(
    event: CapturedEvent,
    url?: string,
    line?: number,
    column?: number,
): CapturedEvent {
    const values = event.exception.values;
    const first = values[0] || (values[0] = {});
    const stacktrace = (first.stacktrace = first.stacktrace || {frames: []});
    const frames = stacktrace.frames;

    if (frames.length === 0) {
        frames.push({
            colno: column,
            lineno: line,
            filename: (isString(url) && (url as string)) || getLocationHref(),
            function: UNKNOWN_FUNCTION,
            in_app: true,
        });
    }

    return event;
}

/**
 * Minimal Chrome / Chromium stack parser. Returns [] when unparsable so
 * onerror url/line/column enhancement can still apply.
 */
function framesFromError(err: Error): ExceptionFrame[] {
    if (!err.stack) {
        return [];
    }

    const chrome =
        /^\s*at (?:(.*?) ?\()?((?:file|https?|blob|chrome-extension|native|eval|webpack|vite|<|>|anonymous|[a-z]:|\/).*?)(?::(\d+))?(?::(\d+))?\)?\s*$/i;
    const gecko =
        /^\s*(.*?)(?:\((.*?)\))?@((?:file|https?|blob).*?)(?::(\d+))(?::(\d+))\s*$/i;

    const lines = String(err.stack).split('\n');
    const frames: ExceptionFrame[] = [];

    for (let i = 0; i < lines.length; i++) {
        let parts = chrome.exec(lines[i]);
        if (parts) {
            frames.push({
                function: parts[1] || UNKNOWN_FUNCTION,
                filename: parts[2],
                lineno: parts[3] ? +parts[3] : null,
                colno: parts[4] ? +parts[4] : null,
                in_app: true,
            });
            continue;
        }

        parts = gecko.exec(lines[i]);
        if (parts) {
            frames.push({
                function: parts[1] || UNKNOWN_FUNCTION,
                filename: parts[3],
                lineno: parts[4] ? +parts[4] : null,
                colno: parts[5] ? +parts[5] : null,
                in_app: true,
            });
        }
    }

    // Sentry / TraceKit store frames oldest → newest
    return frames.reverse();
}

function eventFromInput(input: unknown, options: CaptureOptions): CapturedEvent {
    if (isErrorEvent(input) && (input as ErrorEvent).error) {
        return eventFromInput((input as ErrorEvent).error, options);
    }

    let type = 'Error';
    let value = '';
    let frames: ExceptionFrame[] = [];

    if (isError(input)) {
        const err = input as Error;
        type = err.name || type;
        value = err.message || '';
        frames = framesFromError(err);
    } else if (isDOMError(input) || isDOMException(input)) {
        const err = input as DOMException;
        type = err.name || (isDOMError(input) ? 'DOMError' : 'DOMException');
        value = err.message ? type + ': ' + err.message : type;
    } else if (isPrimitive(input)) {
        if (options.mechanism && options.mechanism.type === 'onunhandledrejection') {
            type = 'UnhandledRejection';
            value = 'Non-Error promise rejection captured with value: ' + String(input);
        } else {
            value = String(input);
        }
    } else {
        value =
            'Non-Error exception captured with keys: ' +
            Object.keys((input as object) || {}).join(', ');
    }

    const exceptionValue: CapturedExceptionValue = {
        type,
        value,
        mechanism: options.mechanism,
    };

    if (frames.length) {
        exceptionValue.stacktrace = {frames};
    }

    return {
        level: options.level || 'error',
        exception: {
            values: [exceptionValue],
        },
        originalException: input,
    };
}

export function captureException(ex: unknown, options: CaptureOptions = {}): CapturedEvent {
    let event = eventFromInput(ex, options);
    event = enhanceEventWithInitialFrame(event, options.url, options.line, options.column);
    if (options.level) {
        event.level = options.level;
    }

    lastCapturedException = ex;
    lastCapturedEvent = event;

    return event;
}

export function getLastCapturedException(): unknown {
    return lastCapturedException;
}

export function getLastCapturedEvent(): CapturedEvent | null {
    return lastCapturedEvent;
}

export function markAsCaptured(ex: unknown): void {
    if (ex && typeof ex === 'object') {
        try {
            (ex as any).__em_captured__ = true;
        } catch (e) {
            // ignore non-extensible
        }
    }
}

export function isAlreadyCaptured(ex: unknown): boolean {
    return !!(ex && typeof ex === 'object' && (ex as any).__em_captured__);
}
