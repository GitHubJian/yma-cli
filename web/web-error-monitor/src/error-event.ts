import {captureException, shouldIgnoreOnError} from './capture';

/**
 * Common resource elements whose load failures fire non-bubbling `error` events.
 * Mirrors Sentry docs "Capturing resource 404s" (IMG/LINK) and extends to SCRIPT etc.
 */
const RESOURCE_KIND: Record<string, string> = {
    SCRIPT: 'script',
    LINK: 'css',
    IMG: 'image',
    AUDIO: 'audio',
    VIDEO: 'video',
    SOURCE: 'source',
    TRACK: 'track',
    OBJECT: 'object',
    EMBED: 'embed',
    IFRAME: 'iframe',
};

let isInstalled = false;
let errorHandler: ((event: Event) => void) | null = null;

function isResourceTarget(target: EventTarget | null): target is Element {
    // Runtime JS errors dispatch ErrorEvent on window — already handled by window.onerror.
    // Resource load failures dispatch on the element and do not bubble; capture phase only.
    if (!target || target === (window as any) || target === document) {
        return false;
    }

    return !!(target as Element).tagName;
}

function getResourceUrl(target: Element): string {
    const el = target as HTMLElement & {src?: string; href?: string};
    return el.src || el.href || '';
}

/**
 * Install window.addEventListener('error', handler, true) following Sentry's
 * recommended approach for static resource load failures:
 * - useCapture must be true (resource errors do not bubble)
 * - skip window/document targets to avoid double-reporting with window.onerror
 * - report IMG / LINK / SCRIPT / media / iframe load failures
 */
export function install() {
    if (isInstalled) {
        return;
    }

    errorHandler = function (event: Event) {
        if (shouldIgnoreOnError()) {
            return;
        }

        const target = event.target;
        if (!isResourceTarget(target)) {
            return;
        }

        const tagName = target.tagName.toUpperCase();
        const kind = RESOURCE_KIND[tagName];
        if (!kind) {
            return;
        }

        const url = getResourceUrl(target);
        const message = 'Failed to load ' + kind + ': ' + url;

        captureException(new Error(message), {
            mechanism: {
                handled: false,
                type: 'resource',
                data: {
                    tagName: tagName.toLowerCase(),
                    url: url,
                },
            },
        });
    };

    // true = capture phase — required; resource load errors do not bubble
    window.addEventListener('error', errorHandler, true);
    isInstalled = true;
}

export function uninstall() {
    if (!isInstalled || !errorHandler) {
        return;
    }

    window.removeEventListener('error', errorHandler, true);
    errorHandler = null;
    isInstalled = false;
}
