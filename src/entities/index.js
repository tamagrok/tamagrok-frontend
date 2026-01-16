/**
 * TamaGROK Entities Module
 * Re-exports all entity classes
 */

// Pet definition and types
export {
    PetDefinition,
    LIFE_STAGE,
    GHOST_TYPE,
    DEFAULT_ANIMATIONS,
    DEFAULT_STATS,
    SPRITESHEET_DEFINITIONS,
    SERIALIZABLES,
} from './PetDefinition.js';

// Plant for garden
export {
    Plant,
    PLANT_AGE,
    PLANT_AGE_LABELS,
    PATCH_IMG,
} from './Plant.js';

// Animal companion
export {
    Animal,
    AnimalDefinition,
} from './Animal.js';

// Pet class (main game entity)
export { Pet } from './Pet.js';

// Note: Pet class is now fully modularized and extends Object2d

export default {
    PetDefinition,
    Pet,
    Plant,
    Animal,
    AnimalDefinition,
    LIFE_STAGE,
    GHOST_TYPE,
    PLANT_AGE,
};
