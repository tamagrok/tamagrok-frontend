/**
 * Core Module Index
 * Re-exports all core modules
 */

// Original core modules
export { default as Object2d } from './Object2d.js';
export { default as Drawer } from './Drawer.js';
export { default as Scene } from './Scene.js';

// Pet Factory
export {
    getRandomAnimalDef,
    getRandomPetDef,
    getPetDefFromParents,
    minimalizePetDef,
    createActivePet,
} from './petFactory.js';
export { default as petFactory } from './petFactory.js';

// Encounters
export {
    queueEvent,
    runRandomEncounters,
} from './encounters.js';
export { default as encounters } from './encounters.js';

// Cheats
export {
    handleInputCode,
    getEncodedInputCode,
} from './cheats.js';
export { default as cheats } from './cheats.js';

// Events
export {
    handleInGameEvents,
} from './events.js';
export { default as events } from './events.js';

// Bootstrap
export {
    initRudderStack,
    registerInputUpdates,
    registerLoadEvents,
    sendSessionEvent,
    loadMods,
    handleFileLoad,
    registerOnDrawEvent,
    unregisterOnDrawEvent,
    getRegisteredDrawEvents,
} from './bootstrap.js';
export { default as bootstrap } from './bootstrap.js';

// Settings Manager
export {
    applySettings,
    setShellBackground,
} from './settingsManager.js';
export { default as settingsManager } from './settingsManager.js';

// Game (init)
export {
    init,
} from './game.js';
export { default as game } from './game.js';

export default {
    Object2d: () => import('./Object2d.js').then(m => m.default),
    Drawer: () => import('./Drawer.js').then(m => m.default),
    Scene: () => import('./Scene.js').then(m => m.default),
    petFactory: () => import('./petFactory.js').then(m => m.default),
    encounters: () => import('./encounters.js').then(m => m.default),
    cheats: () => import('./cheats.js').then(m => m.default),
    events: () => import('./events.js').then(m => m.default),
    bootstrap: () => import('./bootstrap.js').then(m => m.default),
    settingsManager: () => import('./settingsManager.js').then(m => m.default),
    game: () => import('./game.js').then(m => m.default),
};
