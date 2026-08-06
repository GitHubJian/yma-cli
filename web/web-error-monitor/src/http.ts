import {isString} from 'yma-tool';
import {captureBreadcrumb} from './breadcrumb';
import {captureException, CaptureLevel} from './capture';

export interface HttpCaptureOptions {
    failedRequestStatus?: number | false;
    networkError?: boolean;
    breadcrumbs?: boolean;
}

export interface NormalizedHttpOptions {
    failedRequestStatus: number | false;
    networkError: boolean;
    breadcrumbs: boolean;
}

export interface HttpRequestInfo {
    method: string;
    url: string;
    status_code?: number | null;
    reason?: string;
}

export function normalizeHttpOptions(
    opts: HttpCaptureOptions = {},
    defaults: Partial<NormalizedHttpOptions> = {},
): NormalizedHttpOptions {
    const failedDefault =
        defaults.failedRequestStatus !== undefined ? defaults.failedRequestStatus : 400;

    return {
        failedRequestStatus:
            opts.failedRequestStatus === false
                ? false
                : opts.failedRequestStatus != null
                  ? opts.failedRequestStatus
                  : failedDefault,
        networkError: opts.networkError !== false && defaults.networkError !== false,
        breadcrumbs: opts.breadcrumbs !== false && defaults.breadcrumbs !== false,
    };
}

export function shouldCaptureHttpStatus(
    status: number | null | undefined,
    threshold: number | false,
): boolean {
    if (threshold === false || threshold == null || status == null) {
        return false;
    }
    return status >= threshold;
}

export function parseRequestUrl(url: unknown): string | undefined {
    if (isString(url)) {
        return url as string;
    }

    try {
        return (url as URL).toString();
    } catch (e) {
        return undefined;
    }
}

export function reportHttpBreadcrumb(
    category: 'xhr' | 'fetch',
    info: HttpRequestInfo,
    level?: string,
    extra?: Record<string, any>,
): void {
    captureBreadcrumb({
        type: 'http',
        category: category,
        level: level,
        data: Object.assign(
            {
                method: info.method,
                url: info.url,
                status_code: info.status_code != null ? info.status_code : null,
            },
            extra || {},
        ),
    });
}

export function reportHttpException(
    category: 'xhr' | 'fetch',
    message: string,
    info: HttpRequestInfo,
    level: CaptureLevel = 'error',
): void {
    captureException(new Error(message), {
        level: level,
        mechanism: {
            handled: true,
            type: category,
            data: {
                method: info.method,
                url: info.url,
                status_code: info.status_code != null ? info.status_code : null,
                reason: info.reason,
            },
        },
    });
}
