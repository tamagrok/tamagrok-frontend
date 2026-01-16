/**
 * UI Handlers Index
 * 
 * Central re-export of all game handlers.
 * This module unifies all handlers for easy import.
 * 
 * @module ui/handlers
 */

// Navigation handlers
export {
    go_to_home,
    go_to_park,
    go_to_clinic,
    go_to_school,
    show_attended_school_limit_message,
    getOutsideActivityId,
} from './navigation.js';
export { default as navigationHandlers } from './navigation.js';

// Dialog handlers
export {
    show_rating_dialog,
    show_onboarding,
    show_set_pet_name_dialog,
    show_set_username_dialog,
    show_letter,
    show_newspaper,
} from './dialogs.js';
export { default as dialogHandlers } from './dialogs.js';

// Menu handlers
export {
    open_main_menu,
    open_care_menu,
    open_stuff_menu,
    open_bathroom_menu,
    open_credits,
} from './menus.js';
export { default as menuHandlers } from './menus.js';

// Settings handlers
export { open_settings } from './settings.js';
export { default as settingsHandlers } from './settings.js';

// Inventory handlers
export {
    open_food_list,
    open_feeding_menu,
    open_seed_list,
    open_item_list,
    open_accessory_list,
    open_furniture_list,
    open_active_furniture_list,
    open_craftables_list,
    open_room_background_list,
    open_shell_background_list,
    open_background_pattern_list,
    open_food_stats,
    open_plant_stats,
} from './inventory.js';
export { default as inventoryHandlers } from './inventory.js';

// Profile handlers
export {
    open_stats,
    open_profile,
    open_character_collection,
    open_family_tree,
    open_stats_menu,
    open_active_buffs,
} from './profile.js';
export { default as profileHandlers } from './profile.js';

// Social handlers
export {
    open_phone,
    open_friends_list,
    open_social_media,
    open_hubchi_search,
    open_fortune_teller,
} from './social.js';
export { default as socialHandlers } from './social.js';

// Activities handlers
export {
    open_activity_list,
    open_school_activity_list,
    open_mall_activity_list,
    open_market_menu,
    open_sell_list,
    open_game_list,
    open_works_list,
    open_devil_town_activity_list,
    open_underworld_menu,
    open_rabbitholes_list,
} from './activities.js';
export { default as activitiesHandlers } from './activities.js';

// Utilities handlers
export {
    copyToClipboard,
    shell_button,
    sleep,
    clean,
    add_active_pet_to_collection,
} from './utilities.js';
export { default as utilitiesHandlers } from './utilities.js';

// Import all defaults for unified handlers object
import navigationHandlers from './navigation.js';
import dialogHandlers from './dialogs.js';
import menuHandlers from './menus.js';
import settingsHandlers from './settings.js';
import inventoryHandlers from './inventory.js';
import profileHandlers from './profile.js';
import socialHandlers from './social.js';
import activitiesHandlers from './activities.js';
import utilitiesHandlers from './utilities.js';

/**
 * Objeto unificado com todos os handlers
 * Compatível com App.handlers original
 */
export const handlers = {
    // Navigation
    ...navigationHandlers,

    // Dialogs
    ...dialogHandlers,

    // Menus
    ...menuHandlers,

    // Settings
    ...settingsHandlers,

    // Inventory
    ...inventoryHandlers,

    // Profile
    ...profileHandlers,

    // Social
    ...socialHandlers,

    // Activities
    ...activitiesHandlers,

    // Utilities
    ...utilitiesHandlers,
};

/**
 * Initializes handlers in the global App object
 * @param {Object} App - Main application
 * @returns {Object} Registered handlers
 */
export function initializeHandlers(App) {
    if (!App) {
        console.warn('initializeHandlers: App not available');
        return handlers;
    }

    // Mescla handlers existentes com os novos
    App.handlers = {
        ...App.handlers,
        ...handlers,
    };

    console.log(`[Handlers] ${Object.keys(handlers).length} handlers initialized`);

    return App.handlers;
}

// Default export
export default handlers;
