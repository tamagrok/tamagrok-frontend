/**
 * Scene Manager
 * 
 * Scene and resource management functions.
 * Extracted from Tamaweb-main/src/App.js lines 708-743, 1425-1453
 * 
 * @module core/sceneManager
 */

/**
 * preloadImages - Pre-loads list of images
 * @param {string[]} urls - Array of URLs to preload
 * @returns {Promise<Image[]>} Promise with image array
 */
export function preloadImages(urls) {
    const App = globalThis.App;

    const promises = urls.map((url) => {
        return new Promise((resolve, reject) => {
            const image = new Image();

            image.src = checkResourceOverride(url);

            image.onload = () => resolve(image);
            image.onerror = () => reject(`Image failed to load: ${url}`);
        });
    });

    return Promise.all(promises);
}

/**
 * getPreloadedResource - Gets pre-loaded resource or loads dynamically
 * @param {string} url - Resource URL
 * @returns {Image} Pre-loaded or new image
 */
export function getPreloadedResource(url) {
    const App = globalThis.App;

    // Validate and fix URL
    if (!url || url === 'undefined') {
        console.warn('[SceneManager] Invalid URL, using default sprite');
        url = 'resources/img/character/chara_1b.png';
    }

    const preloadedResource = App.preloadedResources?.[url];
    if (!preloadedResource) {
        const image = new Image();
        image.src = checkResourceOverride(url);
        return image;
    }
    return preloadedResource;
}

/**
 * checkResourceOverride - Checks resource override (for mods)
 * @param {string} res - Resource path
 * @returns {string} Real path (with override if exists)
 */
export function checkResourceOverride(res) {
    const App = globalThis.App;

    if (!res) return res;
    return App.resourceOverrides?.[res.replace(location.href, '')] || res;
}

/**
 * isTester - Checks if user is tester
 * @returns {boolean} True if is tester
 */
export function isTester() {
    const App = globalThis.App;

    if (App.settings?.isTester) return true;
    return false;
}

/**
 * setScene - Changes the current game scene
 * @param {Object} scene - Scene object to load
 * @param {boolean} noPositionChange - If true, doesn't change pet position
 * @param {any} onLoadArg - Argument for onLoad callback
 */
export function setScene(scene, noPositionChange, onLoadArg) {
    const App = globalThis.App;

    // Unload previous scene
    App.currentScene?.onUnload?.(scene);

    // Set new scene
    App.currentScene = scene;

    // Pet position
    if (!noPositionChange && App.pet) {
        App.pet.x = scene.petX || '50%';
        App.pet.y = scene.petY || '100%';
    }

    // Food position
    if (scene.foodsX && App.foods) App.foods.x = scene.foodsX;
    if (scene.foodsY && App.foods) App.foods.y = scene.foodsY;

    // Background
    if (App.background?.setImg) {
        App.background.setImg(scene.image);
    }

    // Callback onLoad
    if (scene.onLoad) {
        scene.onLoad(onLoadArg);
    }

    // Update sky
    App.applySky?.();
}

/**
 * reloadScene - Reloads current scene
 * @param {boolean} noPositionChange - If true, doesn't change pet position
 */
export function reloadScene(noPositionChange) {
    const App = globalThis.App;

    setScene(App.currentScene, noPositionChange);
}

/**
 * isRoomFurnishable - Checks if room is customizable
 * @returns {boolean} True if customizable
 */
export function isRoomFurnishable() {
    const App = globalThis.App;

    return App.scene?.home?.image?.includes('furnishable/');
}

/**
 * getFurnishableBackground - Converte path para versão furnishable
 * @param {string} backgroundSrc - Path original
 * @returns {string} Path furnishable
 */
export function getFurnishableBackground(backgroundSrc) {
    return backgroundSrc
        .replace('house/', 'house/furnishable/')
        .replace('outside/', 'outside/furnishable/');
}

/**
 * getFurnitureDefFromId - Gets furniture definition by ID
 * @param {number} id - Furniture ID
 * @returns {Object} Furniture definition
 */
export function getFurnitureDefFromId(id) {
    const App = globalThis.App;

    return App.definitions?.furniture?.find(current => current.id === id);
}

/**
 * addEvent - Adds event to history
 * @param {string} name - Event name
 * @param {Function} payload - Callback to execute
 * @param {boolean} force - Force addition
 * @returns {boolean} True if event was added
 */
export function addEvent(name, payload, force) {
    const App = globalThis.App;

    if (!App.gameEventsHistory[name] || force) {
        App.gameEventsHistory[name] = true;
        payload?.();
        return true;
    }
    return false;
}

/**
 * getRecord - Gets record value
 * @param {string} key - Record key
 * @returns {any} Record value
 */
export function getRecord(key) {
    const App = globalThis.App;

    return App.records?.[key];
}

/**
 * setRecord - Sets record value
 * @param {string} key - Record key
 * @param {any} value - Value to set
 */
export function setRecord(key, value) {
    const App = globalThis.App;

    if (!App.records) App.records = {};
    App.records[key] = value;
}

// Default export
export default {
    preloadImages,
    getPreloadedResource,
    checkResourceOverride,
    isTester,
    setScene,
    reloadScene,
    isRoomFurnishable,
    getFurnishableBackground,
    getFurnitureDefFromId,
    addEvent,
    getRecord,
    setRecord,
};
