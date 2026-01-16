/**
 * UI Components Index
 * 
 * Central re-export of all UI components.
 * 
 * @module ui/components
 */

// Display components
export {
    displayList,
    displayGrid,
    display2xGrid,
    displaySlider,
    displayMessageBubble,
    displayPopup,
    displayConfirm,
    displayPrompt,
    displayEmpty,
    displayUiModal,
    closeAllDisplays,
    haveAnyDisplays,
} from './display.js';
export { default as displayComponents } from './display.js';

// Widget components
export {
    createProgressbar,
    createStepper,
    initTab,
    getBadge,
} from './widgets.js';
export { default as widgetComponents } from './widgets.js';

// Sprite components
export {
    getFoodCSprite,
    getItemCSprite,
    getAccessoryCSprite,
    getGenericCSprite,
    getPlantCSprite,
    getPersona,
    getHarvestIcons,
    getHarvestInventoryUI,
    getEmptyStateUI,
    getUidUI,
    getIcon,
    getGameplayBuffUI,
} from './sprites.js';
export { default as spriteComponents } from './sprites.js';

// Controls components
export {
    toggleGameplayControls,
    getGameplayControlsState,
    initSound,
    playSound,
    playAdvancedSound,
    vibrate,
} from './controls.js';
export { default as controlsComponents } from './controls.js';

// Import all defaults
import displayComponents from './display.js';
import widgetComponents from './widgets.js';
import spriteComponents from './sprites.js';
import controlsComponents from './controls.js';

/**
 * Objeto unificado com todos os components
 */
export const components = {
    ...displayComponents,
    ...widgetComponents,
    ...spriteComponents,
    ...controlsComponents,
};

/**
 * Initializes components in the App object
 * @param {Object} App - Global App object
 */
export function initializeComponents(App) {
    if (!App) {
        console.warn('initializeComponents: App not available');
        return components;
    }

    // Add methods to App
    Object.assign(App, components);

    console.log(`[Components] ${Object.keys(components).length} components initialized`);

    return App;
}

// Default export
export default components;
