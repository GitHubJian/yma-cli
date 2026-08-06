import {getLocationHref, isDocumentHidden, onVisibilityChange, RestoreFn} from './env';
import {captureException} from './capture';

export interface CrashOptions {
    /**
     * Main-thread hang threshold (ms). When setInterval resumes after a gap
     * larger than this, report as hang. Default 5000.
     */
    hangThreshold?: number;
    /** Interval used to probe the main thread (ms). Default 1000. */
    hangInterval?: number;
    /** Detect previous session unclean exit via localStorage. Default true. */
    sessionRecovery?: boolean;
    /** Detect main-thread hang via timer gap. Default true. */
    hang?: boolean;
}

const DEFAULT_HANG_THRESHOLD = 5000;
const DEFAULT_HANG_INTERVAL = 1000;
const SESSION_KEY = '__em_crash_guard__';
/** Refresh localStorage marker at most this often while hanging probe runs. */
const SESSION_WRITE_MIN_INTERVAL = 5000;

interface SessionState {
    href: string;
    ts: number;
    tabId: string;
}

let isInstalled = false;
let hangTimer: number | null = null;
let lastBeat = 0;
let lastSessionWrite = 0;
let tabId = '';
let sessionRecoveryEnabled = false;
let onPageHide: ((ev: PageTransitionEvent) => void) | null = null;
let removeVisibility: RestoreFn | null = null;
let skipNextHang = false;

function safeParse(raw: string | null): SessionState | null {
    if (!raw) {
        return null;
    }
    try {
        return JSON.parse(raw) as SessionState;
    } catch (e) {
        return null;
    }
}

function markSessionActive(force?: boolean) {
    if (!sessionRecoveryEnabled) {
        return;
    }

    const now = Date.now();
    if (!force && now - lastSessionWrite < SESSION_WRITE_MIN_INTERVAL) {
        return;
    }

    try {
        const state: SessionState = {
            href: getLocationHref(),
            ts: now,
            tabId: tabId,
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(state));
        lastSessionWrite = now;
    } catch (e) {
        // private mode / quota
    }
}

function clearSession() {
    if (!sessionRecoveryEnabled) {
        return;
    }

    try {
        const prev = safeParse(localStorage.getItem(SESSION_KEY));
        if (!prev || prev.tabId === tabId) {
            localStorage.removeItem(SESSION_KEY);
        }
    } catch (e) {}
}

function installSessionRecovery() {
    try {
        const prev = safeParse(localStorage.getItem(SESSION_KEY));
        if (prev && prev.ts) {
            captureException(
                new Error(
                    'Page crash recovered from previous session' +
                        (prev.href ? ': ' + prev.href : ''),
                ),
                {
                    level: 'fatal',
                    mechanism: {
                        handled: false,
                        type: 'crash',
                        data: {
                            previousHref: prev.href,
                            previousTs: prev.ts,
                            gap: Date.now() - prev.ts,
                        },
                    },
                },
            );
            localStorage.removeItem(SESSION_KEY);
        }
    } catch (e) {}

    markSessionActive(true);

    onPageHide = function () {
        clearSession();
    };
    window.addEventListener('pagehide', onPageHide);
}

function installHangDetection(threshold: number, interval: number) {
    lastBeat = Date.now();
    skipNextHang = false;

    hangTimer = window.setInterval(function () {
        const now = Date.now();
        const gap = now - lastBeat;
        lastBeat = now;

        // Background tabs throttle timers — skip false hang reports.
        if (isDocumentHidden()) {
            skipNextHang = true;
            return;
        }

        if (skipNextHang) {
            skipNextHang = false;
            markSessionActive();
            return;
        }

        if (gap >= threshold) {
            captureException(new Error('Main thread hang detected: ' + gap + 'ms'), {
                level: 'error',
                mechanism: {
                    handled: true,
                    type: 'hang',
                    data: {
                        duration: gap,
                        threshold: threshold,
                        href: getLocationHref(),
                    },
                },
            });
        }

        markSessionActive();
    }, interval);
}

export function install(options: CrashOptions = {}) {
    if (isInstalled) {
        return;
    }

    tabId =
        Date.now().toString(36) +
        Math.random()
            .toString(36)
            .slice(2, 8);

    const hangThreshold =
        options.hangThreshold != null ? options.hangThreshold : DEFAULT_HANG_THRESHOLD;
    const hangInterval =
        options.hangInterval != null ? options.hangInterval : DEFAULT_HANG_INTERVAL;
    const enableHang = options.hang !== false;
    sessionRecoveryEnabled = options.sessionRecovery !== false;

    if (sessionRecoveryEnabled) {
        installSessionRecovery();
    }

    if (enableHang) {
        installHangDetection(hangThreshold, hangInterval);
    }

    removeVisibility = onVisibilityChange(function (hidden) {
        if (!hidden) {
            // Reset baseline after returning to foreground
            lastBeat = Date.now();
            skipNextHang = true;
        }
    });

    isInstalled = true;
}

export function uninstall() {
    if (!isInstalled) {
        return;
    }

    if (hangTimer != null) {
        clearInterval(hangTimer);
        hangTimer = null;
    }

    if (onPageHide) {
        window.removeEventListener('pagehide', onPageHide);
        onPageHide = null;
    }

    if (removeVisibility) {
        removeVisibility();
        removeVisibility = null;
    }

    clearSession();
    lastBeat = 0;
    lastSessionWrite = 0;
    sessionRecoveryEnabled = false;
    isInstalled = false;
}
