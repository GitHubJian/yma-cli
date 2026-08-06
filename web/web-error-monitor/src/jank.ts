import {captureException} from './capture';
import {isDocumentHidden, onVisibilityChange, RestoreFn} from './env';

export interface JankOptions {
    /** Report longtask / LoAF when duration >= this (ms). Default 200. */
    longTaskThreshold?: number;
    /** Report FPS jank when a single rAF gap >= this (ms). Default 100. */
    frameThreshold?: number;
    /** Enable PerformanceObserver longtask / long-animation-frame. Default true. */
    longTask?: boolean;
    /**
     * Enable requestAnimationFrame frame-gap jank.
     * Default: false when Long Task / LoAF is available, otherwise true.
     */
    fps?: boolean;
}

const DEFAULT_LONGTASK_THRESHOLD = 200;
const DEFAULT_FRAME_THRESHOLD = 100;
const MAX_BUFFERED_REPORTS = 5;

// Capture natives at module load — before timer.install() can wrap them.
const nativeRAF =
    typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame.bind(window)
        : null;
const nativeCancelRAF =
    typeof cancelAnimationFrame === 'function'
        ? cancelAnimationFrame.bind(window)
        : null;

let isInstalled = false;
let longTaskObserver: PerformanceObserver | null = null;
let rafId = 0;
let lastFrameTime = 0;
let fpsRunning = false;
let skipNextFrame = false;
let removeVisibility: RestoreFn | null = null;
let frameThresholdActive = DEFAULT_FRAME_THRESHOLD;

function supportedEntryTypes(): string[] {
    try {
        return (PerformanceObserver && (PerformanceObserver as any).supportedEntryTypes) || [];
    } catch (e) {
        return [];
    }
}

function hasLongTaskSupport(): boolean {
    const types = supportedEntryTypes();
    return (
        types.indexOf('long-animation-frame') !== -1 || types.indexOf('longtask') !== -1
    );
}

function reportJank(message: string, data: Record<string, any>) {
    if (isDocumentHidden()) {
        return;
    }

    captureException(new Error(message), {
        level: 'warning',
        mechanism: {
            handled: true,
            type: 'jank',
            data: data,
        },
    });
}

function installLongTask(threshold: number) {
    if (typeof PerformanceObserver === 'undefined') {
        return;
    }

    const types = supportedEntryTypes();
    const entryType =
        types.indexOf('long-animation-frame') !== -1
            ? 'long-animation-frame'
            : types.indexOf('longtask') !== -1
              ? 'longtask'
              : null;

    if (!entryType) {
        return;
    }

    let bufferedRemaining = MAX_BUFFERED_REPORTS;

    const onEntries = function (list: PerformanceObserverEntryList, fromBuffer?: boolean) {
        const entries = list.getEntries();
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (entry.duration < threshold) {
                continue;
            }

            if (fromBuffer) {
                if (bufferedRemaining <= 0) {
                    continue;
                }
                bufferedRemaining -= 1;
            }

            reportJank(
                (entryType === 'long-animation-frame'
                    ? 'Long animation frame: '
                    : 'Long task: ') +
                    Math.round(entry.duration) +
                    'ms',
                {
                    entryType: entryType,
                    duration: entry.duration,
                    startTime: entry.startTime,
                    name: entry.name,
                    buffered: !!fromBuffer,
                },
            );
        }
    };

    try {
        longTaskObserver = new PerformanceObserver(function (list) {
            onEntries(list, false);
        });
        // Avoid dumping the entire backlog at install; take a small sample instead.
        longTaskObserver.observe({
            type: entryType,
            buffered: false,
        } as PerformanceObserverInit);

        // Optional: one-shot read of recent buffered entries with a hard cap
        try {
            const Ctor = PerformanceObserver as any;
            if (Ctor && typeof Ctor === 'function') {
                const probe = new PerformanceObserver(function () {});
                probe.observe({type: entryType, buffered: true} as PerformanceObserverInit);
                // takeRecords may include buffered entries on supporting browsers
                if (typeof (probe as any).takeRecords === 'function') {
                    const buffered = (probe as any).takeRecords();
                    if (buffered && buffered.length) {
                        onEntries({getEntries: () => buffered} as any, true);
                    }
                }
                probe.disconnect();
            }
        } catch (e) {
            // ignore buffered probe failures
        }
    } catch (e) {
        try {
            longTaskObserver = new PerformanceObserver(function (list) {
                onEntries(list, false);
            });
            longTaskObserver.observe({entryTypes: [entryType]});
        } catch (e2) {
            longTaskObserver = null;
        }
    }
}

function stopFps() {
    if (rafId && nativeCancelRAF) {
        nativeCancelRAF(rafId);
    }
    rafId = 0;
    lastFrameTime = 0;
    fpsRunning = false;
}

function startFps() {
    if (!nativeRAF || fpsRunning || isDocumentHidden()) {
        return;
    }

    fpsRunning = true;
    lastFrameTime = 0;
    skipNextFrame = true;

    function loop(now: number) {
        if (!fpsRunning) {
            return;
        }

        if (isDocumentHidden()) {
            stopFps();
            return;
        }

        if (skipNextFrame) {
            skipNextFrame = false;
            lastFrameTime = now;
        } else if (lastFrameTime && now - lastFrameTime >= frameThresholdActive) {
            const gap = now - lastFrameTime;
            reportJank('Frame jank: ' + Math.round(gap) + 'ms', {
                entryType: 'fps',
                duration: gap,
                startTime: lastFrameTime,
            });
        }

        lastFrameTime = now;
        rafId = nativeRAF!(loop);
    }

    rafId = nativeRAF(loop);
}

function installFps(frameThreshold: number) {
    if (!nativeRAF) {
        return;
    }

    frameThresholdActive = frameThreshold;
    startFps();
}

export function install(options: JankOptions = {}) {
    if (isInstalled) {
        return;
    }

    const longTaskThreshold =
        options.longTaskThreshold != null ? options.longTaskThreshold : DEFAULT_LONGTASK_THRESHOLD;
    const frameThreshold =
        options.frameThreshold != null ? options.frameThreshold : DEFAULT_FRAME_THRESHOLD;
    const enableLongTask = options.longTask !== false;
    // Prefer Long Task API; only fall back to permanent rAF when unavailable
    const enableFps =
        options.fps != null ? options.fps : enableLongTask ? !hasLongTaskSupport() : true;

    if (enableLongTask) {
        installLongTask(longTaskThreshold);
    }

    if (enableFps) {
        installFps(frameThreshold);
    }

    removeVisibility = onVisibilityChange(function (hidden) {
        if (hidden) {
            stopFps();
        } else if (enableFps) {
            startFps();
        }
    });

    isInstalled = true;
}

export function uninstall() {
    if (!isInstalled) {
        return;
    }

    if (longTaskObserver) {
        try {
            longTaskObserver.disconnect();
        } catch (e) {}
        longTaskObserver = null;
    }

    stopFps();

    if (removeVisibility) {
        removeVisibility();
        removeVisibility = null;
    }

    isInstalled = false;
}
