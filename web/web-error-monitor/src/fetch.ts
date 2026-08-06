import {isString, isSupportFetch, toArray} from 'yma-tool';
import {captureException, markAsCaptured} from './capture';
import {
    normalizeHttpOptions,
    NormalizedHttpOptions,
    reportHttpBreadcrumb,
    reportHttpException,
    shouldCaptureHttpStatus,
} from './http';
import {restoreAll, RestoreFn, stub} from './util';

export interface FetchOptions {
    failedRequestStatus?: number | false;
    networkError?: boolean;
    breadcrumbs?: boolean;
}

let isInstalled = false;
const restores: RestoreFn[] = [];
let options: NormalizedHttpOptions = {
    failedRequestStatus: 400,
    networkError: true,
    breadcrumbs: true,
};

function resolveRequestInfo(
    input: RequestInfo | URL,
    init?: RequestInit,
): {method: string; url: string} {
    let method = 'GET';
    let url = '';

    if (isString(input)) {
        url = input as string;
    } else if (typeof URL !== 'undefined' && input instanceof URL) {
        url = input.toString();
    } else if (typeof Request !== 'undefined' && input instanceof Request) {
        url = input.url;
        if (input.method) {
            method = input.method;
        }
    } else {
        url = String(input);
    }

    if (init && init.method) {
        method = init.method;
    }

    return {method: String(method).toUpperCase(), url};
}

export function install(opts: FetchOptions = {}) {
    if (isInstalled || !isSupportFetch(window)) {
        return;
    }

    options = normalizeHttpOptions(opts);

    restores.push(
        stub(window, 'fetch', function (rawFn) {
            return function (this: Window) {
                const args = toArray(arguments) as [
                    input: RequestInfo | URL,
                    init?: RequestInit,
                ];
                const info = resolveRequestInfo(args[0], args[1]);
                const fetchData = {
                    method: info.method,
                    url: info.url,
                    status_code: null as number | null,
                };

                return rawFn
                    .apply(this, args)
                    .then(function (response: Response) {
                        fetchData.status_code = response.status;
                        const failed = shouldCaptureHttpStatus(
                            response.status,
                            options.failedRequestStatus,
                        );

                        if (options.breadcrumbs) {
                            reportHttpBreadcrumb(
                                'fetch',
                                fetchData,
                                failed ? 'error' : undefined,
                            );
                        }

                        if (failed) {
                            reportHttpException(
                                'fetch',
                                'Fetch failed with status ' +
                                    response.status +
                                    ': ' +
                                    fetchData.method +
                                    ' ' +
                                    fetchData.url,
                                Object.assign({reason: 'http_status'}, fetchData),
                            );
                        }

                        return response;
                    })
                    .catch(function (err: unknown) {
                        if (options.breadcrumbs) {
                            reportHttpBreadcrumb('fetch', fetchData, 'error');
                        }

                        if (options.networkError) {
                            captureException(err || new Error('Fetch network error'), {
                                level: 'error',
                                mechanism: {
                                    handled: true,
                                    type: 'fetch',
                                    data: {
                                        method: fetchData.method,
                                        url: fetchData.url,
                                        status_code: fetchData.status_code,
                                        reason: 'network',
                                    },
                                },
                            });
                            markAsCaptured(err);
                        }

                        throw err;
                    });
            };
        }),
    );

    isInstalled = true;
}

export function uninstall() {
    if (!isInstalled) {
        return;
    }

    restoreAll(restores);
    isInstalled = false;
}
