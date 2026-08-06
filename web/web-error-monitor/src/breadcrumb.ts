export interface Breadcrumb {
    timestamp: number;
    category?: string;
    message?: string;
    level?: string;
    type?: string;
    data?: Record<string, any>;
    [key: string]: any;
}

const maxBreadcrumbs = 100;
const buffer: Breadcrumb[] = new Array(maxBreadcrumbs);
let size = 0;
let next = 0;

export function captureBreadcrumb(obj: Record<string, any>): void {
    const crumb: Breadcrumb = Object.assign(
        {
            timestamp: Date.now() / 1000,
        },
        obj,
    );

    buffer[next] = crumb;
    next = (next + 1) % maxBreadcrumbs;
    if (size < maxBreadcrumbs) {
        size += 1;
    }
}

export function getBreadcrumbs(): Breadcrumb[] {
    const out: Breadcrumb[] = [];
    const start = size === maxBreadcrumbs ? next : 0;
    for (let i = 0; i < size; i++) {
        out.push(buffer[(start + i) % maxBreadcrumbs]);
    }
    return out;
}
