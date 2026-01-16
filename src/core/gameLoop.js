/**
 * TamaGROK - Game Loop Module
 * Render loop using requestAnimationFrame
 * 
 * Ported from legacy App.js lines 672-706
 */

import { clamp } from '../utils/math.js';

/**
 * Starts the game loop
 * @param {Object} App - Global App object
 */
export function startGameLoop(App) {
    // Time variables initialization
    App.time = 0;
    App.lastTime = 0;
    App.deltaTime = 0;
    App.fullTime = Date.now();
    App.fpsLastTime = 0;
    App.targetFps = 30;
    App.fpsInterval = 1000 / App.targetFps;
    App.registeredDrawEvents = App.registeredDrawEvents || [];

    /**
     * Frame update - called every frame
     */
    function onFrameUpdate(time) {
        const App = globalThis.App;

        App.date = new Date();
        App.hour = App.date.getHours();
        App.fullTime = App.date.getTime();

        // Continue the loop
        requestAnimationFrame(onFrameUpdate);

        const fpsElapsedTime = App.fullTime - App.fpsLastTime;

        if (fpsElapsedTime > App.fpsInterval) {
            // Update time
            App.time = time;
            const accurateDeltaTime = time - App.lastTime;
            App.playTime = (App.playTime || 0) + accurateDeltaTime;
            App.lastTime = time;
            App.fpsLastTime = App.fullTime - (fpsElapsedTime % App.fpsInterval);

            // Simulate offline progression if time too long
            if (accurateDeltaTime > 5000) {
                App.pet?.simulateAwayProgression?.(accurateDeltaTime);
            }

            // deltaTime clamped
            App.deltaTime = clamp(accurateDeltaTime, 0, 100);

            // ============================================
            // INTERNAL GAME CLOCK (independent of PC time)
            // 4 hours real = 24 hours game time
            // Sleep happens at game hour 23 (~10 min real time)
            // ============================================
            App.gameTimeMs = (App.gameTimeMs || 0) + accurateDeltaTime;
            const CYCLE_MS = 4 * 60 * 60 * 1000;  // 4 hours in ms
            const cycleProgress = (App.gameTimeMs % CYCLE_MS) / CYCLE_MS;  // 0.0 to 1.0
            App.gameHour = Math.floor(cycleProgress * 24);  // 0-23 game hour

            // DRAW EVERYTHING
            App.drawer?.draw();

            // Optional callbacks
            App.onDraw?.();
            App.registeredDrawEvents?.forEach(fn => fn?.());
        }
    }

    // Start the loop
    console.log('[GameLoop] Starting render loop...');
    requestAnimationFrame(onFrameUpdate);
}

/**
 * Register callback to be called every draw
 */
export function registerOnDrawEvent(fn) {
    const App = globalThis.App;
    if (!App.registeredDrawEvents) App.registeredDrawEvents = [];
    return App.registeredDrawEvents.push(fn) - 1;
}

/**
 * Remove draw callback
 */
export function unregisterOnDrawEvent(inp) {
    const App = globalThis.App;
    const index = typeof inp === "function" ? App.registeredDrawEvents.indexOf(inp) : inp;
    if (index !== -1) App.registeredDrawEvents[index] = null;
}

export default {
    startGameLoop,
    registerOnDrawEvent,
    unregisterOnDrawEvent,
};
