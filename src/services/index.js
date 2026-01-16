/**
 * Services Index
 * 
 * Central re-export of all services.
 * 
 * @module services
 */

// Save service
export {
    save,
    load,
    getDBItems,
    loadFromJson,
    getSaveCode,
    exportSaveCode,
    handleSequentiallyLoad,
} from './save.js';
export { default as saveService } from './save.js';

// Analytics service
export {
    sendAnalytics,
    sendFeedback,
    sendErrorLog,
} from './analytics.js';
export { default as analyticsService } from './analytics.js';

// API service
export {
    sendRequest,
    addPetDef,
    getPetDef,
    getRandomPetDefs,
    addInteraction,
    apiService,
} from './api.js';
export { default as apiServiceDefault } from './api.js';

// Helpers
export {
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
} from './helpers.js';
export { default as helpers } from './helpers.js';

// Import defaults
import saveService from './save.js';
import analyticsService from './analytics.js';
import apiService from './api.js';
import helpers from './helpers.js';

/**
 * Unified object with all services
 */
export const services = {
    ...saveService,
    ...analyticsService,
    apiService,
    ...helpers,
};

/**
 * Initialize services on App object
 * @param {Object} App - Global App object
 */
export function initializeServices(App) {
    if (!App) {
        console.warn('initializeServices: App not available');
        return services;
    }

    // Add methods to App
    Object.assign(App, {
        ...saveService,
        ...analyticsService,
        ...helpers,
    });

    // API service as object
    App.apiService = apiService;

    console.log(`[Services] ${Object.keys(services).length} services initialized`);

    return App;
}

// Default export
export default services;
