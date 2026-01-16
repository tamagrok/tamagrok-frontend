/**
 * Systems Index
 * Re-exports all game systems
 */

// Weather system
export {
    applySky,
    setWeather,
    isWeatherEffectActive,
    applyRoomCustomizations,
} from './weather.js';
export { default as weatherSystem } from './weather.js';

// Furniture system
export {
    handleFurnitureSpawn,
    editFurniture,
} from './furniture.js';
export { default as furnitureSystem } from './furniture.js';

// Garden system
export {
    handleGardenPlantsSpawn,
} from './garden.js';
export { default as gardenSystem } from './garden.js';

// Animals system
export {
    handleAnimalsSpawn,
} from './animals.js';
export { default as animalsSystem } from './animals.js';

// Combined systems object
const systems = {
    // Weather
    applySky,
    setWeather,
    isWeatherEffectActive,
    applyRoomCustomizations,
    // Furniture
    handleFurnitureSpawn,
    editFurniture,
    // Garden
    handleGardenPlantsSpawn,
    // Animals
    handleAnimalsSpawn,
};

/**
 * initializeSystems - Initializes systems in the global App object
 * @param {Object} App - Global App object
 */
export function initializeSystems(App) {
    Object.assign(App, systems);
}

export default systems;
