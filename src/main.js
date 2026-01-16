/**
 * TamaGROK - Main Entry Point (ES6 Modules)
 * 100% MODULAR - all classes are imported as ES6 modules
 */

// === CORE ===
import { Object2d } from './core/Object2d.js';
import { Drawer } from './core/Drawer.js';

// === ENTITIES ===
import { PetDefinition, LIFE_STAGE, GHOST_TYPE } from './entities/PetDefinition.js';
import { Pet } from './entities/Pet.js';
import { Animal, AnimalDefinition } from './entities/Animal.js';
import { Plant, PLANT_AGE } from './entities/Plant.js';

// === ACTIVITIES ===
import Activities, { initializeActivities, playEggUfoAnimation, revive } from './activities/index.js';

// === APP ===
import App from './App.js';

// ============================================================
// REGISTER ALL IN GLOBALTHIS (for legacy code compatibility)
// ============================================================

// Core
globalThis.Object2d = Object2d;
globalThis.Drawer = Drawer;

// Entities
globalThis.PetDefinition = PetDefinition;
globalThis.PetDefinition.LIFE_STAGE = LIFE_STAGE;
globalThis.PetDefinition.GHOST_TYPE = GHOST_TYPE;
globalThis.LIFE_STAGE = LIFE_STAGE;
globalThis.GHOST_TYPE = GHOST_TYPE;

globalThis.Pet = Pet;

globalThis.Animal = Animal;
globalThis.AnimalDefinition = AnimalDefinition;

globalThis.Plant = Plant;
globalThis.Plant.AGE = PLANT_AGE;
globalThis.PLANT_AGE = PLANT_AGE;

// Activities
globalThis.Activities = Activities;
globalThis.Activities.playEggUfoAnimation = playEggUfoAnimation;
globalThis.Activities.revive = revive;

console.log('[TamaGROK] MODULAR entities registered:', {
    Object2d: !!globalThis.Object2d,
    Pet: !!globalThis.Pet,
    PetDefinition: !!globalThis.PetDefinition,
    Animal: !!globalThis.Animal,
    Plant: !!globalThis.Plant,
    Activities: !!globalThis.Activities,
});

// ============================================================
// INITIALIZATION
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🎮 TamaGROK 100% Modular - Initializing...');

    try {
        // Initialize Activities (loads all functions)
        await initializeActivities();

        // Call App init()
        await App.init();
        console.log('✅ TamaGROK initialized successfully!');
    } catch (error) {
        console.error('❌ Error initializing TamaGROK:', error);
        const loadingError = document.getElementById('loading-error');
        if (loadingError) {
            loadingError.textContent = 'Loading error. Try reloading the page.';
        }
    }
});
