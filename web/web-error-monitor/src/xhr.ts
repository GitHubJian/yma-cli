import {isFunction, isString, toArray} from 'yma-tool';
import {
    normalizeHttpOptions,
    parseRequestUrl,
    reportHttpBreadcrumb,
    reportHttpException,
    shouldCaptureHttpStatus,
    NormalizedHttpOptions,
} from './http';
import {getFunctionName, restoreAll, RestoreFn, stub, wrap} from './util';

const XHR_DATA_KEY = '__em_xhr__';
const XHR_HOOKED_KEY = '__em_xhr_hooked__';
const XHR_DONE_KEY = '__em_xhr_done__';

export interface XhrOptions {
    failedRequestStatus?: number | false;
    networkError?: boolean;
    timeout?: boolean;
    breadcrumbs?: boolean;
}

interface XhrData {
    method: string;
    url: string;
    status_code: number | null;
}

type EmXMLHttpRequest = XMLHttpRequest & {
    [XHR_DATA_KEY]?: XhrData;
    [XHR_HOOKED_KEY]?: boolean;
    [XHR_DONE_KEY]?: boolean;
};

let isInstalled = false;
const restores: RestoreFn[] = [];
let options: NormalizedHttpOptions & {timeout: boolean} = {
    failedRequestStatus: 400,
    networkError: true,
    breadcrumbs: true,
    timeout: true,
};

function wrapHandlerProp(xhr: EmXMLHttpRequest, prop: string) {
    if (!(prop in xhr) || !isFunction((xhr as any)[prop])) {
        return;
    }

    stub(xhr, prop, function (rawFn) {
        return wrap(rawFn, {
            mechanism: {
                type: 'instrument',
                handled: false,
                data: {
                    function: prop,
                    handler: getFunctionName(rawFn),
                },
            },
        });
    });
}

function getStatus(xhr: XMLHttpRequest): number | null {
    try {
        return xhr.status;
    } catch (e) {
        return null;
    }
}

function isNetworkFailure(xhr: EmXMLHttpRequest): boolean {
    return getStatus(xhr) === 0 && xhr.readyState === 4;
}

function finishRequest(xhr: EmXMLHttpRequest, kind: 'complete' | 'error' | 'timeout') {
    if (xhr[XHR_DONE_KEY]) {
        return;
    }
    xhr[XHR_DONE_KEY] = true;

    const data = xhr[XHR_DATA_KEY];
    if (!data) {
        return;
    }

    const status = getStatus(xhr);
    data.status_code = status;

    const failed =
        kind === 'error' ||
        kind === 'timeout' ||
        isNetworkFailure(xhr) ||
        shouldCaptureHttpStatus(status, options.failedRequestStatus);

    if (options.breadcrumbs) {
        reportHttpBreadcrumb(
            'xhr',
            {method: data.method, url: data.url, status_code: status},
            failed ? 'error' : undefined,
        );
    }

    const info = {method: data.method, url: data.url, status_code: status};

    if (kind === 'timeout') {
        if (options.timeout) {
            reportHttpException(
                'xhr',
                'XHR timeout: ' + data.method + ' ' + data.url,
                Object.assign({reason: 'timeout'}, info),
            );
        }
        return;
    }

    if (kind === 'error' || isNetworkFailure(xhr)) {
        if (options.networkError) {
            reportHttpException(
                'xhr',
                'XHR network error: ' + data.method + ' ' + data.url,
                Object.assign({reason: 'network'}, info),
            );
        }
        return;
    }

    if (shouldCaptureHttpStatus(status, options.failedRequestStatus)) {
        reportHttpException(
            'xhr',
            'XHR failed with status ' + status + ': ' + data.method + ' ' + data.url,
            Object.assign({reason: 'http_status'}, info),
        );
    }
}

function ensureHooks(xhr: EmXMLHttpRequest) {
    if (xhr[XHR_HOOKED_KEY]) {
        return;
    }
    xhr[XHR_HOOKED_KEY] = true;

    xhr.addEventListener('readystatechange', function () {
        if (xhr.readyState === 4) {
            finishRequest(xhr, 'complete');
        }
    });
    xhr.addEventListener('error', function () {
        finishRequest(xhr, 'error');
    });
    xhr.addEventListener('timeout', function () {
        finishRequest(xhr, 'timeout');
    });
    xhr.addEventListener('abort', function () {
        if (xhr[XHR_DONE_KEY]) {
            return;
        }
        xhr[XHR_DONE_KEY] = true;
        const data = xhr[XHR_DATA_KEY];
        if (data && options.breadcrumbs) {
            reportHttpBreadcrumb(
                'xhr',
                {method: data.method, url: data.url, status_code: getStatus(xhr)},
                'info',
                {aborted: true},
            );
        }
    });

    const props = ['onload', 'onerror', 'onprogress', 'ontimeout', 'onreadystatechange'];
    for (let i = 0; i < props.length; i++) {
        wrapHandlerProp(xhr, props[i]);
    }
}

export function install(opts: XhrOptions = {}) {
    if (isInstalled || !('XMLHttpRequest' in window)) {
        return;
    }

    const normalized = normalizeHttpOptions(opts);
    options = {
        failedRequestStatus: normalized.failedRequestStatus,
        networkError: normalized.networkError,
        breadcrumbs: normalized.breadcrumbs,
        timeout: opts.timeout !== false,
    };

    const xhrProto = XMLHttpRequest.prototype;

    restores.push(
        stub(xhrProto, 'open', function (rawFn) {
            return function (this: EmXMLHttpRequest) {
                const args = toArray(arguments) as [
                    method: string,
                    url: string | URL,
                    async?: boolean,
                    username?: string | null,
                    password?: string | null,
                ];

                const method = isString(args[0]) ? String(args[0]).toUpperCase() : undefined;
                const url = parseRequestUrl(args[1]);

                if (method && url) {
                    this[XHR_DATA_KEY] = {
                        method: method,
                        url: url,
                        status_code: null,
                    };
                    this[XHR_DONE_KEY] = false;
                    this[XHR_HOOKED_KEY] = false;
                }

                return rawFn.apply(this, args);
            };
        }),
    );

    restores.push(
        stub(xhrProto, 'send', function (rawFn) {
            return function (this: EmXMLHttpRequest) {
                const args = toArray(arguments);
                if (this[XHR_DATA_KEY]) {
                    ensureHooks(this);
                }
                return rawFn.apply(this, args);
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
