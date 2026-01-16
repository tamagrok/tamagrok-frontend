/**
 * Game Helpers
 * 
 * Helper functions for game logic: time, dates, seasons, payment.
 * 
 * @module services/helpers
 */

import { clamp } from '../utils/math.js';
import { random } from '../utils/random.js';
import { randomFromArray } from '../utils/array.js';

/**
 * formatTo12Hours - Formats hour to 12h format
 * @param {number} hour - Hour (0-23)
 * @returns {string} Formatted hour
 */
export function formatTo12Hours(hour) {
    return hour > 12 ? hour - 12 + 'pm' : hour + 'am';
}

/**
 * getDayId - Gets unique day ID
 * @param {boolean} forCurrentUser - If true, includes userId
 * @returns {number} Day ID
 */
export function getDayId(forCurrentUser) {
    const App = globalThis.App;

    if (forCurrentUser) {
        return +(
            getDayId() + (App.userId || 1234)
        ).toString().slice(0, 10);
    }

    const date = new Date();
    return +`${date.getFullYear()}${date.getMonth()}${date.getDate() + 2}`;
}

/**
 * isSalesDay - Checks if it's a promotion day
 * @returns {boolean} True if it's a promotion day
 */
export function isSalesDay() {
    let day = new Date().getDate();
    return [7, 12, 18, 20, 25, 29, 30].includes(day);
}

/**
 * isDuringChristmas - Checks if it's Christmas period
 * @returns {boolean} True if it's Christmas period
 */
export function isDuringChristmas() {
    const App = globalThis.App;
    const moment = globalThis.moment;

    return moment().isBetween(
        moment(App.constants.CHRISTMAS_TIME.start, 'MM-DD'),
        moment(App.constants.CHRISTMAS_TIME.end, 'MM-DD'),
        null, '[]');
}

/**
 * isChristmasDay - Checks if it's Christmas day
 * @returns {boolean} True if it's Christmas day
 */
export function isChristmasDay() {
    const App = globalThis.App;
    const moment = globalThis.moment;

    return moment().isSame(
        moment(App.constants.CHRISTMAS_TIME.absDay, 'MM-DD'),
        'day');
}

/**
 * isSleepHour - Checks if it's sleep time
 * Uses INTERNAL GAME CLOCK (App.gameHour) instead of real PC time.
 * 4 real hours = 24 game hours cycle. Sleep at game hour 23 (~10 min real).
 * @param {number} hour - Game hour (0-23), defaults to App.gameHour
 * @returns {boolean} True if it's sleep time
 */
export function isSleepHour(hour) {
    const App = globalThis.App;

    // Use internal game hour instead of PC real time
    hour = hour ?? App?.gameHour ?? 0;

    // Sleep only at game hour 23 (last ~10 minutes of 4-hour cycle)
    return hour >= 23;
}

/**
 * getSeason - Gets current season
 * @param {moment} date - Date (optional)
 * @returns {string} Season name
 */
export function getSeason(date) {
    const App = globalThis.App;
    const moment = globalThis.moment;

    if (!date) date = moment();

    if (App.settings.season !== 'auto') {
        return App.settings.season;
    }

    const month = date.month(); // 0 = january, 11 = december

    if (month >= 2 && month <= 4) {
        return "spring";   // march, april, may
    } else if (month >= 5 && month <= 7) {
        return "summer";   // june, july, august
    } else if (month >= 8 && month <= 10) {
        return "autumn";   // september, october, november
    } else {
        return "winter";   // december, january, february
    }
}

/**
 * getSeasonColor - Gets season colors
 * @param {string} name - Season name
 * @returns {Array} Color mapping array
 */
export function getSeasonColor(name) {
    const App = globalThis.App;
    const { SEASON_COLORS } = App.constants;
    const { source } = SEASON_COLORS;

    const currentSeason = SEASON_COLORS[name] || SEASON_COLORS['spring'];
    const [shadow, base, highlight] = currentSeason;

    return [
        [source.shadow0, shadow],
        [source.shadow1, shadow],
        [source.base, base],
        [source.highlight, highlight],
    ];
}

/**
 * isWithinHour - Checks if hour is within range
 * @param {number} current - Current hour
 * @param {number} start - Start hour
 * @param {number} end - End hour
 * @returns {boolean} True if within range
 */
export function isWithinHour(current, start, end) {
    start = clampWithin24HourFormat(start);
    end = clampWithin24HourFormat(end);
    current = clampWithin24HourFormat(current);
    if (start <= end) {
        return current >= start && current < end;
    } else {
        return current >= start || current < end;
    }
}

/**
 * clampWithin24HourFormat - Normalizes hour to 0-23
 * @param {number} hour - Hour
 * @returns {number} Normalized hour
 */
export function clampWithin24HourFormat(hour) {
    return ((hour % 24) + 24) % 24;
}

/**
 * getOutOfStockCounter - Creates pseudorandom stock counter
 * @param {number} seed - Random seed
 * @returns {Function} isOutOfStock function
 */
export function getOutOfStockCounter(seed) {
    const pRandom = globalThis.pRandom;

    if (!seed) seed = random(1, 999999999);

    pRandom.save();
    pRandom.seed = seed;
    const randomArray = new Array(100).fill(50).map(() => pRandom.getIntBetween(0, 100)).reverse();
    pRandom.load();
    let pointer = 0;

    const isOutOfStock = (percent) => {
        pointer += 1;
        if (pointer >= randomArray.length) pointer = 0;
        return (randomArray.at(pointer) || 50) < percent;
    };

    return isOutOfStock;
}

/**
 * pay - Processes payment
 * @param {number} amount - Amount to pay
 * @returns {boolean} True if payment successful
 */
export function pay(amount) {
    const App = globalThis.App;

    if (App.pet.stats.gold < amount) {
        App.displayPopup(`Don't have enough money!`);
        return false;
    }
    App.pet.stats.gold -= amount;
    return true;
}

/**
 * addNumToObject - Adds number to object property
 * @param {Object} obj - Object
 * @param {string} key - Key
 * @param {number} amount - Amount to add
 */
export function addNumToObject(obj, key, amount) {
    if (!obj[key]) obj[key] = amount;
    else obj[key] += amount;
}

/**
 * getPreciseTimeFromNow - Gets precise time from now
 * @param {number} time - Timestamp
 * @returns {string} Formatted time
 */
export function getPreciseTimeFromNow(time) {
    const moment = globalThis.moment;

    const duration = moment.duration(moment(time).diff(moment()));

    const hours = Math.floor(duration.asHours());
    const minutes = Math.floor(duration.asMinutes()) % 60;

    if (hours > 0) {
        return `${hours} hour${hours !== 1 ? 's' : ''} and ${minutes} minute${minutes !== 1 ? 's' : ''}`;
    } else {
        return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
}

/**
 * wait - Waits for ms milliseconds
 * @param {number} ms - Milliseconds
 * @returns {Promise} Promise resolved after ms
 */
export function wait(ms = 0) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * fadeScreen - Efeito de fade na tela
 * @param {Object} options - Opções { middleFn, endFn, speed }
 */
export function fadeScreen({ middleFn, endFn, speed = 0.005 } = {}) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;

    let phase = 'fadeIn';
    new Object2d({
        image: App.getPreloadedResource('resources/img/misc/black_overlay_01.png'),
        opacity: 0,
        x: 0, y: 0, z: 1000,
        onDraw: (me) => {
            const step = speed * App.deltaTime;

            if (phase === 'fadeIn') {
                me.opacity += step;
                if (me.opacity >= 1.75) {
                    me.opacity = 1.75;
                    middleFn?.();
                    phase = 'fadeOut';
                }
            } else if (phase === 'fadeOut') {
                me.opacity -= step;
                if (me.opacity <= 0) {
                    endFn?.();
                    me.removeObject();
                }
            }
        }
    });
}

/**
 * isCompanionAllowed - Checks if companion is allowed in the scene
 * @param {Object} room - Scene (optional)
 * @returns {boolean} True if allowed
 */
export function isCompanionAllowed(room) {
    const App = globalThis.App;

    if (!room) room = App.currentScene;

    const allowedScenes = [
        App.scene.home,
        App.scene.bathroom,
        App.scene.kitchen,
        App.scene.graveyard,
        App.scene.parentsHome,
    ];

    return allowedScenes.includes(room);
}

/**
 * getRandomGameplayBuff - Gets random buff
 * @returns {string} Buff key
 */
export function getRandomGameplayBuff() {
    const App = globalThis.App;
    return randomFromArray(Object.values(App.definitions.gameplay_buffs)).key;
}

/**
 * isGameplayBuffActive - Checks if buff is active
 * @param {string} buffKey - Buff key
 * @returns {boolean} True if active
 */
export function isGameplayBuffActive(buffKey) {
    const App = globalThis.App;
    const hasBuff = App.animals.list.some(a => a.stats.buff === buffKey);
    return hasBuff;
}

/**
 * getGameplayBuffDefinitionFromKey - Gets buff definition
 * @param {string} buffKey - Buff key
 * @returns {Object} Buff definition
 */
export function getGameplayBuffDefinitionFromKey(buffKey) {
    const App = globalThis.App;
    return App.definitions.gameplay_buffs[buffKey];
}

/**
 * installAsPWA - Instala como PWA
 */
export function installAsPWA() {
    const App = globalThis.App;

    if (!App.deferredInstallPrompt) return false;
    App.deferredInstallPrompt.prompt();
    App.deferredInstallPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
            App.sendAnalytics('pwa_install', navigator?.userAgent);
        } else {
            App.sendAnalytics('pwa_install_cancel', navigator?.userAgent);
        }
    });
}

/**
 * setShellBackground - Define background do shell
 * @param {string} url - URL da imagem
 * @returns {boolean} True se sucesso
 */
export function setShellBackground(url) {
    const App = globalThis.App;

    if (!url) return;
    document.querySelector("body > div.root > div.dom-shell").style.backgroundImage = `url(${url})`;
    document.querySelector(".background").style.backgroundImage = `url(${url})`;
    App.shellBackground = url;

    document.querySelector('.shell-btn.main').style.backgroundImage = `url(${App.shellBackground})`;
    document.querySelector('.shell-btn.right').style.backgroundImage = `url(${App.shellBackground})`;
    document.querySelector('.shell-btn.left').style.backgroundImage = `url(${App.shellBackground})`;
    return true;
}

/**
 * createNotification - Creates system notification
 * @param {string} title - Title
 * @param {string} body - Body
 */
export function createNotification(title, body) {
    const App = globalThis.App;

    if (!App.settings.notifications) return false;

    const options = {
        body: body,
        icon: `android-icon-48x48.png`,
    };
    new Notification(title, options);
}

/**
 * getEncodedInputCode - Encodes input code
 * @param {string} code - Code
 * @returns {string} Encoded code
 */
export function getEncodedInputCode(code) {
    const App = globalThis.App;
    const encoded = `${App.constants.INPUT_BASE_64}${btoa(code)}`;
    return encoded;
}

/**
 * getEvent - Gets event from history
 * @param {string} name - Event name
 * @returns {boolean|undefined} Event state
 */
export function getEvent(name) {
    const App = globalThis.App;
    return App.gameEventsHistory?.[name];
}

/**
 * addRecord - Adds or updates record
 * @param {string} name - Record name
 * @param {number} value - Value to add/set
 * @param {boolean} shouldReplaceValue - If true, replaces value
 * @returns {number} New record value
 */
export function addRecord(name, value = 1, shouldReplaceValue) {
    const App = globalThis.App;
    if (!App.records) App.records = {};
    const currentValue = App.records[name] || 0;
    App.records[name] = shouldReplaceValue ? value : currentValue + value;
    return App.records[name];
}

// Default export
export default {
    formatTo12Hours,
    getDayId,
    isSalesDay,
    isDuringChristmas,
    isChristmasDay,
    isSleepHour,
    getSeason,
    getSeasonColor,
    isWithinHour,
    clampWithin24HourFormat,
    getOutOfStockCounter,
    pay,
    addNumToObject,
    getPreciseTimeFromNow,
    wait,
    fadeScreen,
    isCompanionAllowed,
    getRandomGameplayBuff,
    isGameplayBuffActive,
    getGameplayBuffDefinitionFromKey,
    installAsPWA,
    setShellBackground,
    createNotification,
    getEncodedInputCode,
    getEvent,
    addRecord,
};
