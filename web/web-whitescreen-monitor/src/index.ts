export enum Status {
    ERROR = 'Error',
    OK = 'OK',
}

export interface WhitescreenCallbackPayload {
    status: Status;
    st: number | null;
}

export interface WhitescreenOptions {
    /** 视为空白的容器选择器，实际为 CSS 片段 */
    xPathSelectors?: string[];
    /** 是否启用骨架屏对比 */
    hasSkeleton?: boolean;
    /** 持续白屏时的最大轮询次数，达到后停止。默认 10 */
    maxLoop?: number;
    callback?: (payload: WhitescreenCallbackPayload) => void;
}

export interface WhitescreenMonitor {
    stop: () => void;
}

const DEFAULT_SELECTORS = ['html', 'body', '#app'];
const DEFAULT_MAX_LOOP = 10;

function whitescreen({
    xPathSelectors = DEFAULT_SELECTORS,
    hasSkeleton = false,
    maxLoop = DEFAULT_MAX_LOOP,
    callback = () => {},
}: WhitescreenOptions = {}): WhitescreenMonitor {
    const current: string[] = [];
    const workInProgress: string[] = [];
    let skeletonLoopNum = 0;
    let whiteLoopNum = 0;
    let timer: null | number = null;
    let lastStatus: Status | null = null;
    let stopped = false;

    function stopTimer() {
        if (timer !== null) {
            clearInterval(timer);
            timer = null;
        }
    }

    function onLoad() {
        scheduleSample();
    }

    function stop() {
        stopped = true;
        stopTimer();
        window.removeEventListener('load', onLoad);
    }

    function getMonitorSt(): number | null {
        // @ts-ignore
        return window.__whitescreen_monitor_st__ || null;
    }

    function emit(status: Status) {
        if (stopped || lastStatus === status) {
            return;
        }
        lastStatus = status;
        callback({
            status,
            st: getMonitorSt(),
        });
    }

    function scheduleSample() {
        if (stopped) {
            return;
        }

        if ('requestIdleCallback' in window) {
            // timeout 保证繁忙时仍会采样，避免 timeRemaining === 0 时整轮空转
            window.requestIdleCallback(() => {
                if (!stopped) {
                    sampling();
                }
            }, {timeout: 1000});
        } else {
            sampling();
        }
    }

    function startPolling(): void {
        if (stopped || timer !== null) {
            return;
        }
        timer = window.setInterval(() => {
            if (hasSkeleton) {
                skeletonLoopNum++;
                workInProgress.length = 0;
            }
            scheduleSample();
        }, 1000);
    }

    function sampling() {
        if (stopped) {
            return;
        }

        let emptyPoints = 0;
        for (let i = 1; i <= 9; i++) {
            const xElements = document.elementsFromPoint((window.innerWidth * i) / 10, window.innerHeight / 2);
            const yElements = document.elementsFromPoint(window.innerWidth / 2, (window.innerHeight * i) / 10);

            if (isContainer(xElements[0] as Element | undefined)) {
                emptyPoints++;
            }

            if (i != 5) {
                if (isContainer(yElements[0] as Element | undefined)) {
                    emptyPoints++;
                }
            }
        }

        // 页面出现非容器内容
        if (emptyPoints !== 17) {
            if (hasSkeleton) {
                // 首帧已采到内容：启动轮询，用后续帧对比骨架是否被替换
                if (!skeletonLoopNum) {
                    startPolling();
                    return;
                }

                // 骨架屏未替换：选择器序列未变化
                if (current.join() === workInProgress.join()) {
                    emit(Status.ERROR);
                    stop();
                    return;
                }
            }

            emit(Status.OK);
            stop();
            return;
        }

        // 持续白屏
        whiteLoopNum++;
        emit(Status.ERROR);
        startPolling();

        if (whiteLoopNum >= maxLoop) {
            stop();
        }
    }

    function isContainer(el: Element | undefined) {
        if (!el) {
            return true;
        }

        const selector = getSelector(el);

        if (hasSkeleton) {
            skeletonLoopNum ? workInProgress.push(selector) : current.push(selector);
        }

        return xPathSelectors.indexOf(selector) !== -1;
    }

    function getSelector(el: Element) {
        if (el.id) {
            return '#' + el.id;
        }

        const className = getClassName(el);
        if (className) {
            return (
                '.' +
                className
                    .split(/\s+/)
                    .filter(item => !!item)
                    .join('.')
            );
        }

        return el.nodeName.toLowerCase();
    }

    function getClassName(el: Element): string {
        const {className} = el;
        if (typeof className === 'string') {
            return className;
        }
        // SVGElement.className 为 SVGAnimatedString
        if (className && typeof (className as SVGAnimatedString).baseVal === 'string') {
            return (className as SVGAnimatedString).baseVal;
        }
        return el.getAttribute('class') || '';
    }

    if (hasSkeleton) {
        // 尽早采首帧；页面已 complete 时也启动，避免晚初始化失效
        scheduleSample();
    } else if (document.readyState === 'complete') {
        scheduleSample();
    } else {
        window.addEventListener('load', onLoad);
    }

    return {stop};
}

export default whitescreen;
