/**
 * Weather System
 * Manages weather, sky and atmospheric effects
 * Extracted from App.js lines 1660-1760
 */

/**
 * applySky - Applies sky state based on time of day
 * Calculates weather conditions and renders appropriate sky
 */
export function applySky() {
    const App = globalThis.App;
    const pRandom = globalThis.pRandom;
    const pRandomFromArray = globalThis.pRandomFromArray;
    const random = globalThis.random;

    // Check if App.sky was initialized
    if (!App.sky || !App.skyOverlay || !App.skyWeather) {
        console.warn('[Weather] App.sky not initialized yet, skipping applySky');
        return;
    }

    const { AFTERNOON_TIME, EVENING_TIME, NIGHT_TIME } = App.constants;
    const date = new Date();
    const h = App.clampWithin24HourFormat(new Date().getHours() + App.settings.sleepingHoursOffset);

    const isOutside = App.background.imageSrc?.indexOf('outside/') != -1;
    const season = App.getSeason();

    // weather z-index
    App.skyWeather.z = isOutside ? 999.1 : -998;

    // base weather chance
    let weatherEffectChance = random(3, 10, date.getDate());
    if (App.isDuringChristmas()) weatherEffectChance += 25;
    if (App.isChristmasDay()) weatherEffectChance += 100;

    // pRandom setup
    pRandom.save();
    const seed = h + date.getDate() + App.userId;
    pRandom.seed = seed;

    // weather effect based on season
    let weatherEffect = 'rain';
    switch (season) {
        case "spring": break;
        case "summer": break;
        case "autumn":
            weatherEffectChance += 5;
            weatherEffect = pRandomFromArray(['snow', 'rain', 'rain', 'rain']);
            break;
        case "winter":
            weatherEffectChance += 15;
            weatherEffect = 'snow';
            break;
    }

    setWeather(weatherEffect);
    App.skyWeather.hidden = !pRandom.getPercent(weatherEffectChance);

    // pRandom reset
    pRandom.load();

    // sky based on time of day
    let sky;
    if (h >= AFTERNOON_TIME[0] && h < AFTERNOON_TIME[1]) sky = 'afternoon';
    else if (h >= EVENING_TIME[0] && h < EVENING_TIME[1]) sky = 'evening';
    else if (h >= NIGHT_TIME[0] || h < NIGHT_TIME[1]) sky = 'night';
    else sky = 'morning';

    // weather / season affecting sky
    let renderedSky = sky;
    switch (season) {
        case "winter":
            break;
    }

    if (!App.skyWeather.hidden) {
        const currentWeather = App.skyWeather.name;
        switch (currentWeather) {
            case "rain":
                if (sky === 'afternoon') renderedSky = 'morning';
                break;
            case "snow":
                if (sky === 'afternoon') renderedSky = 'morning';
                if (sky === 'night') renderedSky = 'night_cold';
                if (sky === 'evening') renderedSky = 'evening_cold';
                break;
        }
    }

    App.sky.name = sky;

    // Check if images are preloaded before attempting to use
    const skyImg = App.preloadedResources[`resources/img/background/sky/${renderedSky}.png`];
    const overlayImg = App.preloadedResources[`resources/img/background/sky/${renderedSky}_overlay.png`];

    if (skyImg) {
        App.sky.setImage(skyImg);
    }
    if (overlayImg) {
        App.skyOverlay.setImage(overlayImg);
    }

    setTimeout(() => App.skyOverlay.hidden = !isOutside);
    if (sky == 'afternoon' || sky == 'morning') App.skyOverlay.hidden = true;
}

/**
 * setWeather - Sets weather type (rain/snow)
 * @param {string} type - Weather type ('rain' or 'snow')
 */
export function setWeather(type) {
    const App = globalThis.App;

    switch (type) {
        case 'rain':
            App.skyWeather.image = App.preloadedResources["resources/img/background/sky/rain_01.png"];
            App.skyWeather.composite = "xor";
            App.skyWeather.flipSpeed = 200;
            break;
        case 'snow':
            App.skyWeather.image = App.preloadedResources["resources/img/background/sky/snow_01.png"];
            App.skyWeather.composite = "normal";
            App.skyWeather.flipSpeed = 400;
            break;
    }
    App.skyWeather.name = type;
}

/**
 * isWeatherEffectActive - Checks if weather effect is active
 * @returns {boolean}
 */
export function isWeatherEffectActive() {
    const App = globalThis.App;
    return !App.skyWeather.hidden;
}

/**
 * applyRoomCustomizations - Aplica customizações de sala
 * @param {object} data - Dados de customização por sala
 */
export function applyRoomCustomizations(data) {
    const App = globalThis.App;

    if (typeof data !== 'object' || !data) return;
    Object.keys(data).forEach(key => {
        const scene = App.scene[key];
        if (!scene) return console.error('Invalid scene:', key);
        scene.image = data[key].image;
    });
}

// Default export
export default {
    applySky,
    setWeather,
    isWeatherEffectActive,
    applyRoomCustomizations,
};
