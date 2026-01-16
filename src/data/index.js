/**
 * TamaGROK Data Module
 * Re-exports all data definitions
 */

// Core consumables
export { food, LIFE_STAGE } from './food.js';
export { items } from './items.js';
export { plants } from './plants.js';

// Furniture and room customization
export { roomBackgrounds, furniture, shellBackgrounds, backgroundPatterns } from './furniture.js';

// Accessories
export { accessories } from './accessories.js';

// Progress and rewards
export { achievements } from './achievements.js';

// Content (mail, tweets)
export { mail, tweets, mailAffirmations, mailNews, tweetsGeneric } from './content.js';

// Gameplay systems
export { gameplayBuffs, rabbitHoleActivities, ONE_HOUR } from './buffs.js';

// UI definitions
export { icons, themes, mainMenu, outsideActivities } from './ui.js';

/**
 * Combined definitions object (for compatibility)
 */
import { food, LIFE_STAGE } from './food.js';
import { items } from './items.js';
import { plants } from './plants.js';
import { roomBackgrounds, furniture, shellBackgrounds, backgroundPatterns } from './furniture.js';
import { accessories } from './accessories.js';
import { achievements } from './achievements.js';
import { mail, tweets } from './content.js';
import { gameplayBuffs, rabbitHoleActivities } from './buffs.js';
import { icons, themes, mainMenu, outsideActivities } from './ui.js';

export const definitions = {
    food,
    item: items,
    plant: plants,
    room_background: roomBackgrounds,
    furniture,
    shell_background: shellBackgrounds,
    background_pattern: backgroundPatterns,
    accessories,
    achievements,
    mail,
    tweets,
    gameplay_buffs: gameplayBuffs,
    rabbit_hole_activities: rabbitHoleActivities,
    icons,
    themes,
    main_menu: mainMenu,
    outside_activities: outsideActivities,
    LIFE_STAGE,
};

export default definitions;
