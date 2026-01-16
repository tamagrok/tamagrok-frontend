/**
 * Save Service
 * 
 * Save/load management using IndexedDB and localStorage fallback.
 * 
 * @module services/save
 */

import { random } from '../utils/random.js';

/**
 * save - Save game state
 * @param {boolean} noIndicator - If true, don't show indicator
 */
export function save(noIndicator) {
    const App = globalThis.App;
    const Missions = globalThis.Missions;

    if (!App.pet || !App.loadingEnded) return;

    const timeElapsedSinceLastSave = App.time - (App.temp.lastSaved ?? 0);
    if (noIndicator && timeElapsedSinceLastSave < (App.constants.AUTO_SAVE_INTERVAL_SECS / 2) * 1000) {
        return;
    }

    App.temp.lastSaved = Infinity; // prevent re-saving until save is complete

    const localStorageItemKeys = [
        'user_name',
        'user_id',
        'pet',
        'records',
        'ingame_events_history',
        'missions',
        'furniture',
        'plants',
        'animals',
        'play_time',
        'last_time',
        'settings',
    ];

    let savingData = [];
    const setItem = (key, value) => {
        savingData = [...savingData, [key, value]];

        if (localStorageItemKeys.includes(key)) {
            window.localStorage?.setItem(key, JSON.stringify(value));
        }
    };

    setItem('pet', App.pet.serializeStats());
    setItem('settings', (App.settings));
    setItem('last_time', Date.now());
    setItem('user_id', App.userId);
    setItem('user_name', App.userName);
    setItem('ingame_events_history', (App.gameEventsHistory));
    setItem('play_time', App.playTime);
    setItem('shell_background_v2.2', App.shellBackground);
    setItem('mods', (App.mods));
    setItem('records', (App.records));
    setItem('room_customization', ({
        home: {
            image: App.scene.home.image,
        },
        bathroom: {
            image: App.scene.bathroom.image,
        },
        kitchen: {
            image: App.scene.kitchen.image
        }
    }));
    setItem('missions', ({
        current: Missions.current,
        currentStep: Missions.currentStep,
        currentPts: Missions.currentPts,
        refreshTime: Missions.refreshTime
    }));
    setItem('furniture', App.ownedFurniture);
    setItem('plants', App.plants);
    setItem('animals', {
        ...App.animals,
        list: [
            ...App.animals.list.map(a => a.serialize())
        ]
    });

    if (!noIndicator) {
        const saveIcon = document.querySelector('.save-indicator');
        if (saveIcon) {
            saveIcon.style.display = '';
            setTimeout(() => saveIcon.style.display = 'none', 2000);
        }
    }

    if (!savingData?.length) {
        App.sendErrorLog(`savingData-no-length: ${savingData?.length}`);
        return;
    }

    window.idbKeyval?.setMany(savingData)
        .then(() => App.temp.lastSaved = App.time)
        .catch((e) => {
            setTimeout(() => App.temp.lastSaved = App.time, 5000);
            App.sendErrorLog(`idbKeyval-setMany: ${e}`);
        });
}

/**
 * load - Loads game state
 * @returns {Promise<Object>} Loaded data
 */
export async function load() {
    const App = globalThis.App;

    let hasLoadError = false;

    const getLocalStorageItem = (key) => {
        const item = window.localStorage?.getItem(key);
        try {
            const json = JSON.parse(item);
            return json;
        } catch (e) { }
        return false;
    };

    const getItem = async (key, defaultValue) => {
        if (!window.idbKeyval) {
            hasLoadError = true;
            return defaultValue;
        }
        const value = await window.idbKeyval.get(key);
        const fallbackValue = getLocalStorageItem(key);
        if (fallbackValue && !value) {
            console.log('save data fallback', { key, value, fallbackValue });
        }
        return value !== null && value !== undefined
            ? value
            : fallbackValue || defaultValue;
    };

    const pet = await getItem('pet', {});
    const settings = await getItem('settings', null);
    const lastTime = await getItem('last_time', false);
    const eventsHistory = await getItem('ingame_events_history', null);
    const roomCustomizations = await getItem('room_customization', null);
    const mods = await getItem('mods', App.mods);
    const records = await getItem('records', App.records);

    const userId = await getItem('user_id', random(100000000000, 999999999999));
    App.userId = userId;

    const userName = await getItem('user_name', null);
    App.userName = userName === 'null' ? null : userName;

    App.playTime = parseInt(await getItem('play_time', 0), 10);

    const defaultShellBg = 'resources/img/ui/shell_background_02.png';
    // Always force shell_background_02.png
    const shellBackground = defaultShellBg;

    const missions = await getItem('missions', {});
    const furniture = await getItem('furniture', false);
    const plants = await getItem('plants', App.plants);
    const animals = await getItem('animals', App.animals);

    App.loadedData = {
        pet,
        settings,
        lastTime,
        eventsHistory,
        roomCustomizations,
        shellBackground,
        playTime: App.playTime,
        mods,
        records,
        missions,
        furniture,
        plants,
        animals,
        hasLoadError
    };

    return App.loadedData;
}

/**
 * getDBItems - Gets all items from IndexedDB
 * @returns {Promise<Object>} All items
 */
export async function getDBItems() {
    const entries = await window.idbKeyval.entries();
    return entries.reduce((acc, [key, value]) => acc = { ...acc, [key]: value }, {});
}

/**
 * loadFromJson - Loads data from a JSON
 * @param {Object} json - Data to load
 * @param {Function} callbackFn - Callback after loading
 */
export async function loadFromJson(json, callbackFn) {
    const App = globalThis.App;

    const ignoreKeys = [
        'user_name',
        'user_id',
        'play_time',
        'last_time',
        'mods',
        'shell_background_v2.2',
    ];

    App.save();
    App.save = () => { };

    // handle animals to update their lastStatsUpdate time to now
    json.animals?.list?.forEach(a => {
        a.lastStatsUpdate = Date.now();
    });

    // handle auto-age on by resetting last birthday
    if (json.pet) {
        json.pet.birthday = Date.now();
    }

    for (let key of Object.keys(json)) {
        if (ignoreKeys.includes(key)) continue;
        await window.idbKeyval.set(key, json[key]);
    }
    const allowedKeys = [...Object.keys(json), ...ignoreKeys];
    const currentKeys = await window.idbKeyval.keys();
    for (let key of currentKeys) {
        if (!allowedKeys.includes(key)) {
            await window.idbKeyval.del(key);
        }
    }

    callbackFn?.();
}

/**
 * getSaveCode - Generates save code for export
 * @param {Object} providedStorage - Optional storage
 * @returns {Promise<string>} Save code
 */
export async function getSaveCode(providedStorage) {
    const storage = providedStorage ?? await getDBItems();
    const serializableStorage = Object.assign({}, storage);
    const unserializableAttributes = ['shell_background_v2.2', 'mods'];
    unserializableAttributes.forEach(attribute => delete serializableStorage[attribute]);
    const charCode = `save:${btoa(encodeURIComponent(JSON.stringify(serializableStorage)))}:endsave`;
    return charCode;
}

/**
 * exportSaveCode - Exports save as file
 * @param {string} providedCode - Optional code
 */
export async function exportSaveCode(providedCode) {
    const App = globalThis.App;
    const downloadTextFile = globalThis.downloadTextFile;
    const generateTimestamp = globalThis.generateTimestamp;

    const loadingPopup = App.displayPopup('loading...');
    const code = providedCode ?? await getSaveCode();
    loadingPopup.close();
    downloadTextFile(`${App.petDefinition.name}_${generateTimestamp()}.tws`, code);
}

/**
 * handleSequentiallyLoad - Carrega dados sequencialmente com fallbacks
 * @param {Array} loaders - Array de funções loader
 * @returns {Promise<Object>} Dados carregados
 */
export async function handleSequentiallyLoad(loaders) {
    const App = globalThis.App;
    const UI = globalThis.UI;

    const isValid = (data) => Boolean(data?.lastTime && data.pet?.name);
    let mainData;

    try {
        for (const loader of loaders) {
            const data = await loader();
            if (!mainData) mainData = data; // first loader is main data
            if (data.hasLoadError) throw 'LoadError7520';
            if (isValid(data)) return data;
        }
    } catch (e) {
        const _save = App.save;
        App.save = () => { };
        const display = App.displayConfirm(`${App.getIcon('warning')} Something went wrong when trying to initialize the load system.`, [
            {
                name: 'Reload',
                class: 'back-btn',
                onclick: () => {
                    window.location.reload();
                    return true;
                }
            },
            {
                name: 'Continue (Unsafe)',
                onclick: () => {
                    return App.displayConfirm(`You might lose your progress if you continue!`, [
                        {
                            name: 'Continue',
                            onclick: () => {
                                App.save = _save;
                                display.close();
                                return false;
                            }
                        },
                        {
                            name: 'Cancel',
                            class: 'back-btn',
                            onclick: () => { }
                        }
                    ]);
                }
            },
            {
                name: 'View Error',
                onclick: () => {
                    return App.displayConfirm(e, [
                        {
                            name: 'ok',
                            onclick: () => { }
                        }
                    ]);
                }
            }
        ]);
        console.error(e);
        App.sendAnalytics('LoaderError', `${e} - ${navigator?.userAgent}`);
        UI.fadeOut(document.querySelector('.loading-text'));
    }

    return mainData;
}

// Default export
export default {
    save,
    load,
    getDBItems,
    loadFromJson,
    getSaveCode,
    exportSaveCode,
    handleSequentiallyLoad,
};
