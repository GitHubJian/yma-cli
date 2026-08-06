export function getLocationHref(): string {
    try {
        return (document && document.location && document.location.href) || '';
    } catch (e) {
        return '';
    }
}

export function isDocumentHidden(): boolean {
    try {
        return typeof document !== 'undefined' && !!document.hidden;
    } catch (e) {
        return false;
    }
}

export type RestoreFn = () => void;

export function onVisibilityChange(cb: (hidden: boolean) => void): RestoreFn {
    if (typeof document === 'undefined' || !document.addEventListener) {
        return function () {};
    }

    const handler = function () {
        cb(!!document.hidden);
    };
    document.addEventListener('visibilitychange', handler);
    return function () {
        document.removeEventListener('visibilitychange', handler);
    };
}
