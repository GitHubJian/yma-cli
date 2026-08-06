import {hasOwn, isFunction, toArray} from 'yma-tool';
import {captureException, ignoreNextOnError, Mechanism} from './capture';

export type RestoreFn = () => void;

interface WrapOptions {
    deep?: boolean;
    before?: (...args: any[]) => void;
    mechanism?: Mechanism;
    [key: string]: any;
}

/**
 * Replace obj[name] with replacement(rawFn, name). Returns a restore function.
 */
export function stub(
    obj: Record<string, any> | null | undefined,
    name: string,
    replacement: (rawFn: any, name: string) => any,
): RestoreFn {
    if (obj == null) {
        return function () {};
    }

    const rawFn = obj[name];
    const wrapped = replacement(rawFn, name);
    if (wrapped && typeof wrapped === 'function') {
        wrapped.__stub__ = true;
        wrapped.__raw__ = rawFn;
    }
    obj[name] = wrapped;

    return function restore() {
        try {
            if (obj[name] === wrapped || (obj[name] && obj[name].__raw__ === rawFn)) {
                obj[name] = rawFn;
            }
        } catch (e) {
            // ignore
        }
    };
}

export function restoreAll(restores: RestoreFn[]): void {
    while (restores.length) {
        const restore = restores.pop();
        if (restore) {
            try {
                restore();
            } catch (e) {
                // ignore
            }
        }
    }
}

export function wrap(
    func: any,
    options: WrapOptions = {
        deep: false,
        before: function () {},
    },
) {
    const {deep, before} = options;

    if (!isFunction(func)) {
        return func;
    }

    try {
        if (func.__is__) {
            return func;
        }

        if (func.__wrapper__) {
            return func.__wrapper__;
        }
    } catch (e) {
        return func;
    }

    function wrapper(this: any) {
        const args: any[] = [];
        let i = arguments.length;

        if (before && isFunction(before)) {
            before.apply(this, toArray(arguments));
        }

        while (i--) {
            args[i] = deep ? wrap(arguments[i], options) : arguments[i];
        }

        try {
            return func.apply(this, args);
        } catch (e) {
            ignoreNextOnError();
            captureException(e as Error, options);
            throw e;
        }
    }

    for (const prop in func) {
        if (hasOwn(func, prop)) {
            (wrapper as any)[prop] = func[prop];
        }
    }

    wrapper.prototype = func.prototype;
    func.__wrapper__ = wrapper;
    (wrapper as any).__is__ = true;
    (wrapper as any).__raw__ = func;

    return wrapper;
}

export function getFunctionName(fn: unknown): string {
    try {
        return ((fn as Function) && (fn as Function).name) || '<anonymous>';
    } catch (e) {
        return '<anonymous>';
    }
}

export {getLocationHref, isDocumentHidden, onVisibilityChange} from './env';
