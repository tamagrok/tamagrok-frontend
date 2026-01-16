/**
 * TamaGROK - Activities Index
 * Central re-export for all activity modules
 * 
 * This file provides a unified entry point for the Activities class
 * and all activity-related functions.
 */

// Core classes
export { TimelineDirector } from './TimelineDirector.js';

// Utility functions
export {
    task_foam,
    task_endWork,
    task_floatingHearts,
    task_floatingObjects,
    task_nonSwayingFloatingObjects,
    task_handleLeavingAnimals,
    task_winSkillPointFromSchool,
    task_winMoneyFromArcade,
} from './utils.js';

// Ghost/Angel/Demon activities
export {
    ghost_befriendingGame,
    angel_grantWish,
    angel_bless,
    demon_whisper,
    demon_scare,
} from './ghost.js';

// Arcade minigames
export {
    flagsGame,
    dogWashingGame,
    barTimingGame,
    fallingStuffGame,
    plantMatchingGame,
    opponentMimicGame,
} from './minigames.js';

// Work activities
export {
    standWork,
    officeWork,
} from './work.js';

// Core pet activities
export {
    bathe,
    poop,
    wedding,
    birthday,
    pet,
    getDressed,
    playEggUfoAnimation,
    revive,
    useItem,
    useFood,
    goToCook,
    redecorRoom,
    goToActivities,
} from './core.js';

// Location activities
export {
    goToRestaurant,
    goToPark,
    goToClinic,
    goToWalkwayMall,
    goToArcade,
    goToMarket,
    invitePlaydate,
    stayAtParents,
} from './locations.js';

// School activities
export {
    school_ExpressionGame,
    school_EnduranceGame,
    school_CardShuffleGame,
} from './school.js';

// Default export with all activities as static methods
// This maintains compatibility with the original Activities class pattern
const Activities = {
    // TimelineDirector
    TimelineDirector: null, // Will be set dynamically

    // Utils
    task_foam: null,
    task_endWork: null,
    task_floatingHearts: null,
    task_floatingObjects: null,
    task_nonSwayingFloatingObjects: null,
    task_handleLeavingAnimals: null,
    task_winSkillPointFromSchool: null,
    task_winMoneyFromArcade: null,

    // Ghost
    ghost_befriendingGame: null,
    angel_grantWish: null,
    angel_bless: null,
    demon_whisper: null,
    demon_scare: null,

    // Minigames
    flagsGame: null,
    dogWashingGame: null,
    barTimingGame: null,
    fallingStuffGame: null,
    plantMatchingGame: null,
    opponentMimicGame: null,

    // Work
    standWork: null,
    officeWork: null,

    // Core
    bathe: null,
    poop: null,
    wedding: null,
    birthday: null,
    pet: null,
    getDressed: null,
    playEggUfoAnimation: null,
    revive: null,
    useItem: null,
    useFood: null,
    goToCook: null,
    redecorRoom: null,
    goToActivities: null,

    // Locations
    goToRestaurant: null,
    goToPark: null,
    goToClinic: null,
    goToWalkwayMall: null,
    goToArcade: null,
    goToMarket: null,
    invitePlaydate: null,
    stayAtParents: null,

    // School
    school_ExpressionGame: null,
    school_EnduranceGame: null,
    school_CardShuffleGame: null,
};

// Dynamic import and assignment for lazy loading
export async function initializeActivities() {
    const [
        timelineModule,
        utilsModule,
        ghostModule,
        minigamesModule,
        workModule,
        coreModule,
        locationsModule,
        schoolModule,
    ] = await Promise.all([
        import('./TimelineDirector.js'),
        import('./utils.js'),
        import('./ghost.js'),
        import('./minigames.js'),
        import('./work.js'),
        import('./core.js'),
        import('./locations.js'),
        import('./school.js'),
    ]);

    // Assign all exports to Activities object
    Object.assign(Activities, {
        TimelineDirector: timelineModule.TimelineDirector,
        ...utilsModule,
        ...ghostModule,
        ...minigamesModule,
        ...workModule,
        ...coreModule,
        ...locationsModule,
        ...schoolModule,
    });

    return Activities;
}

export default Activities;
