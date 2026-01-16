/**
 * Bootstrap Module
 * Game initialization and configuration functions
 * Extracted from App.js lines 170-451, 452-507, 535-663
 */

/**
 * initRudderStack - Initialize RudderStack analytics
 */
export function initRudderStack() {
    const App = globalThis.App;
    const rudderanalytics = globalThis.rudderanalytics;

    // Check if RudderStack is available
    if (!rudderanalytics?.identify) {
        console.warn('[Bootstrap] RudderStack not available, skipping initRudderStack');
        return;
    }

    rudderanalytics.identify(App.userId, {
        username: App.userName,
        petName: App.petDefinition?.name,
        playTime: App.playTime,
        isOnItch: App.isOnItch,
    });
}

/**
 * registerInputUpdates - Register mouse/touch events
 */
export function registerInputUpdates() {
    const App = globalThis.App;

    const moveEventHandler = (evt) => {
        const rect = App.drawer.canvas.getBoundingClientRect();

        let x, y;
        const target = evt.type.startsWith("touch") ? evt.targetTouches[0] : evt;
        x = target.clientX - rect.left;
        y = target.clientY - rect.top;

        x = Math.max(0, Math.min(x, rect.width));
        y = Math.max(0, Math.min(y, rect.height));

        App.mouse.x = x / 2;
        App.mouse.y = y / 2;
    };

    document.addEventListener('mousemove', moveEventHandler);
    document.addEventListener('touchmove', moveEventHandler);
    document.addEventListener('mousedown', () => App.mouse.isDown = true);
    document.addEventListener('mouseup', () => App.mouse.isDown = false);
    document.addEventListener('touchstart', () => App.mouse.isDown = true);
    document.addEventListener('touchend', () => App.mouse.isDown = false);
}

/**
 * registerLoadEvents - Register DOM load events
 */
export function registerLoadEvents() {
    const App = globalThis.App;
    const UI = globalThis.UI;

    const initializeRenderer = () => {
        App.targetFps = 60;
        App.fpsInterval = 1000 / App.targetFps;
        App.fpsLastTime = Date.now();
        App.fpsStartTime = App.fpsLastTime;
        // onFrameUpdate removed - now using startGameLoop in game.js
    };

    document.addEventListener('DOMContentLoaded', function (event) {
        initializeRenderer();
    });

    window.onbeforeunload = function () {
        App.sendSessionEvent(false);
    };

    if (navigator.storage && "persist" in navigator.storage) {
        navigator.storage.persist().then((persistent) => {
            App.isStoragePersistent = persistent;
        });
    }
}

/**
 * sendSessionEvent - Send session events (login/logout)
 * @param {boolean} login - true for login, false for logout
 */
export function sendSessionEvent(login) {
    const App = globalThis.App;
    const VERSION = globalThis.VERSION;

    if (login) {
        const analyticsData = {
            session_id: App.sessionId,
            play_time_mins: (Math.round(App.playTime) / 1000 / 60).toFixed(2),
            away: (App.awayTime || -1),
            sprite: App.petDefinition?.sprite,
            is_egg: App.pet?.stats.is_egg,
            gold: App.pet?.stats.gold,
            ver: VERSION
        };
        App.sendAnalytics('login', JSON.stringify(analyticsData));
    } else {
        const analyticsData = {
            session_id: App.sessionId,
            hunger: Math.round(App.pet?.stats.current_hunger),
            fun: Math.round(App.pet?.stats.current_fun),
            health: Math.round(App.pet?.stats.current_health),
            sleep: Math.round(App.pet?.stats.current_sleep),
            bladder: Math.round(App.pet?.stats.current_bladder),
            is_egg: App.pet?.stats.is_egg,
            has_poop_out: App.pet?.stats.has_poop_out,
            is_sleeping: App.pet?.stats.is_sleeping,
        };
        App.sendAnalytics('logout', JSON.stringify(analyticsData));
    }
}

/**
 * loadMods - Load game mods
 * @param {Array} mods - Array of mods to load
 */
export function loadMods(mods) {
    const App = globalThis.App;

    if (typeof mods !== 'object' || !mods || !mods.length) return;
    App.mods = mods;
    App.mods.forEach(mod => {
        if (mod.replaced_resources) {
            mod.replaced_resources.forEach(([source, target]) => {
                App.resourceOverrides[source] = target;
            });
        }
    });
}

/**
 * handleFileLoad - Handle file uploads
 * @param {HTMLInputElement} inputElement - Input file element
 * @param {string} readType - Read type (readAsDataURL, readAsText, etc)
 * @param {Function} onLoad - Callback on file load
 */
export function handleFileLoad(inputElement, readType = 'readAsDataURL', onLoad) {
    inputElement.onchange = () => {
        const file = inputElement.files[0];
        const reader = new FileReader();
        reader.addEventListener(
            "load",
            () => { return onLoad(reader.result); },
            false,
        );
        if (file) {
            reader[readType](file);
        }
    };
}

/**
 * registeredDrawEvents - Array of registered draw events
 */
let registeredDrawEvents = [];

/**
 * registerOnDrawEvent - Register a draw event
 * @param {Function} fn - Function to execute each frame
 * @returns {number} Index of registered event
 */
export function registerOnDrawEvent(fn) {
    return registeredDrawEvents.push(fn) - 1;
}

/**
 * unregisterOnDrawEvent - Remove a draw event
 * @param {Function|number} inp - Function or index to remove
 */
export function unregisterOnDrawEvent(inp) {
    const index = typeof inp === "function" ? registeredDrawEvents.indexOf(inp) : inp;
    if (index !== -1) registeredDrawEvents[index] = null;
}

/**
 * getRegisteredDrawEvents - Returns registered draw events
 * @returns {Array}
 */
export function getRegisteredDrawEvents() {
    return registeredDrawEvents;
}

// Default export
export default {
    initRudderStack,
    registerInputUpdates,
    registerLoadEvents,
    sendSessionEvent,
    loadMods,
    handleFileLoad,
    registerOnDrawEvent,
    unregisterOnDrawEvent,
    getRegisteredDrawEvents,
};
