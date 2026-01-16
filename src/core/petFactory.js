/**
 * Pet Factory Module
 * Functions for creating and manipulating pet definitions
 * Extracted from App.js lines 1763-1887
 */

/**
 * getRandomAnimalDef - Gets a random animal definition
 * @param {string} type - Animal type
 * @returns {object} Animal definition
 */
export function getRandomAnimalDef(type) {
    const App = globalThis.App;
    const randomFromArray = globalThis.randomFromArray;

    const defs = Object.entries(App.definitions.animals)
        .filter(([key, def]) => !type || def.type === type)
        .map(([key, def]) => ({ key, ...def }));

    return randomFromArray(defs);
}

/**
 * getRandomPetDef - Generates a random pet definition
 * @param {number} age - Pet life stage (default: adult)
 * @param {number} seed - Seed for deterministic randomization
 * @returns {PetDefinition} New pet definition
 */
export function getRandomPetDef(age, seed) {
    const PetDefinition = globalThis.PetDefinition;
    const pRandom = globalThis.pRandom;
    const randomFromArray = globalThis.randomFromArray;
    const pRandomFromArray = globalThis.pRandomFromArray;
    const getRandomName = globalThis.getRandomName;

    if (age === undefined) age = PetDefinition.LIFE_STAGE.adult;

    pRandom.save();
    let rndArrayFn = randomFromArray;

    if (seed !== undefined) {
        pRandom.seed = seed;
        rndArrayFn = pRandomFromArray;
    }

    let sprite;
    switch (age) {
        case PetDefinition.LIFE_STAGE.baby:
            sprite = rndArrayFn(globalThis.PET_BABY_CHARACTERS);
            break;
        case PetDefinition.LIFE_STAGE.child:
            sprite = rndArrayFn(globalThis.PET_CHILD_CHARACTERS);
            break;
        case PetDefinition.LIFE_STAGE.teen:
            sprite = rndArrayFn(globalThis.PET_TEEN_CHARACTERS);
            break;
        case PetDefinition.LIFE_STAGE.elder:
            sprite = rndArrayFn(globalThis.PET_ELDER_CHARACTERS);
            break;
        default:
            sprite = rndArrayFn(globalThis.PET_ADULT_CHARACTERS);
            break;
    }

    let pet = new PetDefinition({
        sprite,
        name: 'Little Grok',
    });
    pet.setStats({
        current_hunger: 100,
        current_sleep: 100,
        current_fun: 100
    });
    pRandom.load();
    return pet;
}

/**
 * getPetDefFromParents - Creates a child pet from two parents
 * @param {PetDefinition} parentA - Main parent
 * @param {PetDefinition} parentB - Second parent
 * @returns {PetDefinition} New child pet definition
 */
export function getPetDefFromParents(parentA, parentB) {
    const App = globalThis.App;
    const PetDefinition = globalThis.PetDefinition;
    const getRandomName = globalThis.getRandomName;
    const random = globalThis.random;

    parentA.stats.player_friendship = 100;
    parentA.stats.is_player_family = true;
    parentB.stats.player_friendship = 80;
    parentB.stats.is_player_family = true;

    const sprite = PetDefinition.getOffspringSprite(parentA, parentB);
    const newPetDefinition = new PetDefinition({
        name: 'Little Grok',
        sprite,
    }).setStats({ is_egg: true, is_ghost: parentB.stats.is_ghost });

    newPetDefinition.friends = [parentA, parentB];
    newPetDefinition.family = [
        ...parentA.family,
        [parentA, parentB].map(parent => minimalizePetDef(parent))
    ];

    newPetDefinition.inventory = parentA.inventory;
    newPetDefinition.stats.gold = parentA.stats.gold + random(50, 150);
    newPetDefinition.stats.current_health = 100;

    return newPetDefinition;
}

/**
 * minimalizePetDef - Creates minimized version of PetDefinition
 * @param {PetDefinition} petDef - Complete pet definition
 * @returns {object} Reduced pet version
 */
export function minimalizePetDef(petDef) {
    return {
        sprite: petDef.sprite,
        name: petDef.name,
        birthday: petDef.birthday,
        accessories: petDef.accessories || [],
        lastBirthday: petDef.lastBirthday,
        stats: {
            is_ghost: petDef.stats.is_ghost,
        }
    };
}

/**
 * createActivePet - Creates active Pet instance in the scene
 * @param {PetDefinition} petDef - Pet definition
 * @param {object} props - Additional properties
 * @returns {Pet} Pet instance
 */
export function createActivePet(petDef, props = {}) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;

    if (petDef.sprite) App.handlers.add_active_pet_to_collection(petDef.sprite);

    return new Pet(petDef, {
        z: App.constants.ACTIVE_PET_Z,
        scale: 1,
        castShadow: true,
        ...props
    });
}

// Default export
export default {
    getRandomAnimalDef,
    getRandomPetDef,
    getPetDefFromParents,
    minimalizePetDef,
    createActivePet,
};
