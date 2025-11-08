import { writable, derived, get } from 'svelte/store';

/**
 * @typedef {Object} PomodoroActions
 * @property {function(): void} startTimer
 * @property {function(): void} pauseTimer
 * @property {function(): void} resetTimer
 * @property {function(string): void} switchMode
 * @property {function(): void} timerFinished
 */

// State stores
export const timerMode = writable('work'); // 'work' or 'break'
export const timerSeconds = writable(25 * 60);
export const isTimerRunning = writable(false);
export const pomodoroCount = writable(0);
export const timerInterval = writable(/** @type {number | null} */ (null));

// Derived stores
export const timerDisplay = derived(timerSeconds, $seconds => {
    const minutes = Math.floor($seconds / 60);
    const seconds = $seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
});

export const timerProgress = derived(
    [timerSeconds, timerMode],
    ([$seconds, $mode]) => {
        const totalSeconds = $mode === 'work' ? 25 * 60 : 5 * 60;
        return ((totalSeconds - $seconds) / totalSeconds) * 100;
    }
);

// Actions
export const pomodoroActions = {
    startTimer() {
        if (get(isTimerRunning)) return;

        isTimerRunning.set(true);

        const interval = setInterval(() => {
            timerSeconds.update(seconds => {
                if (seconds <= 1) {
                    this.timerFinished();
                    return 0;
                }
                return seconds - 1;
            });
        }, 1000);

        timerInterval.set(/** @type {number} */ (interval));
    },

    pauseTimer() {
        isTimerRunning.set(false);
        const $interval = get(timerInterval);
        if ($interval) {
            clearInterval($interval);
            timerInterval.set(null);
        }
    },

    resetTimer() {
        this.pauseTimer();
        const $mode = get(timerMode);
        timerSeconds.set($mode === 'work' ? 25 * 60 : 5 * 60);
    },

    /**
     * @param {string} mode
     */
    switchMode(mode) {
        this.pauseTimer();
        timerMode.set(mode);
        timerSeconds.set(mode === 'work' ? 25 * 60 : 5 * 60);
    },

    timerFinished() {
        this.pauseTimer();

        const $mode = get(timerMode);

        if ($mode === 'work') {
            pomodoroCount.update(count => count + 1);

            // Show notification
            if (Notification.permission === 'granted') {
                new Notification('Pomodoro Selesai!', {
                    body: 'Waktunya istirahat sejenak!',
                    icon: '/favicon.ico'
                });
            }
        }

        // Auto switch mode
        const nextMode = $mode === 'work' ? 'break' : 'work';
        this.switchMode(nextMode);
    }
};