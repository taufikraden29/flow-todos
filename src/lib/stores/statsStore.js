import { writable, derived } from 'svelte/store';
import { todos } from './todoStore';

// Derived store untuk completed tasks count
export const completedTasks = derived(todos, /** @type {function} */ ($todos) => {
    return /** @type {import('./todoStore').Todo[]} */ ($todos).filter(todo => todo.completed).length;
});

// Store untuk daily stats
export const dailyStats = writable({
    date: new Date().toISOString().split('T')[0],
    pomodoroCount: 0,
    completedTasks: 0,
    totalFocusTime: 0
});

// Reset stats daily
function resetDailyStats() {
    const today = new Date().toISOString().split('T')[0];
    dailyStats.update(stats => {
        if (stats.date !== today) {
            return {
                date: today,
                pomodoroCount: 0,
                completedTasks: 0,
                totalFocusTime: 0
            };
        }
        return stats;
    });
}

// Run daily check
setInterval(resetDailyStats, 60000); // Check every minute