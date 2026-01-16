/**
 * TamaGROK - Buffs and Activities Definitions
 * Gameplay buffs and rabbit hole activities
 */

/**
 * Gameplay buffs (garden enhancements, etc.)
 */
export const gameplayBuffs = {
    // Garden buffs
    doubleHarvest: {
        key: 'doubleHarvest',
        name: '+ Harvests',
        description: 'Increases the amount of harvests in the garden.',
        type: 'garden',
    },
    increasedWateredDuration: {
        key: 'increasedWateredDuration',
        name: '+ Wet Duration',
        description: 'Increases the amount the plants stay hydrated by 3 hours.',
        type: 'garden',
    },
    longerDeathDuration: {
        key: 'longerDeathDuration',
        name: '+ Health Duration',
        description: 'Increases the time before the plants start dying without water by 8 hours.',
        type: 'garden',
    },
    shorterGrowthDelay: {
        key: 'shorterGrowthDelay',
        name: '+ Growth',
        description: 'Makes plants grow faster.',
        type: 'garden',
    },
};

/**
 * Time constant for activity durations (in milliseconds)
 * ONE_HOUR = 3600000ms
 */
export const ONE_HOUR = 3600000;

/**
 * Rabbit hole activities (off-screen activities)
 * onEnd effects are marked for runtime injection
 */
export const rabbitHoleActivities = [
    {
        name: 'Go to movies',
        durationMult: 0.75, // 0.75 * ONE_HOUR
        effects: { fun: 100, hunger: 25, adjustCare: true },
    },
    {
        name: 'Visit library',
        durationMult: 0.25,
        withAnother: true,
        effects: { fun: 50 },
    },
    {
        name: 'Go to restaurant',
        durationMult: 0.75,
        effects: { fun: 25, hunger: 100, sleep: -25 },
    },
    {
        name: 'Go to coffee shop',
        durationMult: 0.35,
        effects: { fun: 35, hunger: 30, sleep: -40 },
    },
    {
        name: 'Visit museum',
        durationMult: 1,
        effects: { fun: 100, hunger: 30, sleep: -10, adjustCare: true },
    },
    {
        name: 'Visit food festival',
        durationMult: 1,
        effects: { funRandom: [-50, 50], hunger: 70, sleep: -25 },
    },
    {
        name: 'Attend concert',
        durationMult: 1.5,
        effects: { fun: 100, hunger: 40, sleep: -50, adjustCare: true },
    },
    {
        name: 'Visit theme park',
        durationMult: 2,
        effects: { fun: 100, hunger: 60, sleep: -75, adjustCare: true },
    },
    {
        name: 'Relax in nebula spa',
        durationMult: 0.5,
        effects: { fun: 35, hunger: 10, sleep: 50, health: 50, adjustCare: true },
    },
    {
        name: 'Explore alien forest',
        durationMult: 0.32,
        effects: { fun: 30, health: 20 },
    },
    {
        name: 'Go to starlight disco',
        durationMult: 1.5,
        isNew: false,
        effects: { fun: 90, hunger: 25, sleep: -50 },
    },
];

export default {
    gameplayBuffs,
    rabbitHoleActivities,
    ONE_HOUR,
};
