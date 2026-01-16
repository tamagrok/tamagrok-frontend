/**
 * Events Module
 * In-game events system (notifications, updates, prompts)
 * Extracted from App.js lines 962-1089
 */

/**
 * handleInGameEvents - Processes initial events and notifications
 * Executed after bootstrap to show important dialogs
 * 
 * NOTE: Popups disabled for Agent usage
 */
export function handleInGameEvents() {
    const App = globalThis.App;

    // Add active pet to collection
    App.handlers.add_active_pet_to_collection();

    // Skip all notification popups - Agent mode
    console.log('[Events] Popups disabled - Agent mode');
}

// Default export
export default {
    handleInGameEvents,
};
