/**
 * TamaGROK - Plant Class
 * Manages garden plants with growth, watering, and status
 * 
 * Dependencies: App (global), Object2d, lerp, clamp
 */

import { clamp } from '../utils/math.js';
import { lerp } from '../utils/math.js';
import { Object2d } from '../core/Object2d.js';

/**
 * Plant age stages
 */
export const PLANT_AGE = {
    seedling: 0,
    tiny: 1,
    grown: 2,
    dead: 3,
};

/**
 * Age labels (reverse mapping)
 */
export const PLANT_AGE_LABELS = Object.fromEntries(
    Object.entries(PLANT_AGE).map(([key, value]) => [value, key])
);

/**
 * Patch image paths
 */
export const PATCH_IMG = {
    normal: 'resources/img/misc/garden_patch_01.png',
    wet: 'resources/img/misc/garden_patch_01_wet.png',
};

/**
 * Plant class for garden management
 */
export class Plant {
    static AGE = PLANT_AGE;
    static AGE_LABELS = PLANT_AGE_LABELS;
    static PATCH_IMG = PATCH_IMG;

    isWatered = false;

    constructor(config) {
        const App = globalThis.App;
        const ONE_HOUR = App?.constants?.ONE_HOUR || 3600000;

        this.growthDelay = ONE_HOUR * 9;
        this.wateredDuration = ONE_HOUR * 2;
        this.deathDuration = ONE_HOUR * 20;

        const {
            name,
            age = PLANT_AGE.seedling,
            lastGrowthTime = Date.now(),
            lastWatered = Date.now() - this.wateredDuration - 1000,
        } = config;

        this.age = age;
        this.name = name;
        this.lastGrowthTime = lastGrowthTime;

        const defWateredDuration = this.getDefinition(name)?.wateredDuration;
        if (defWateredDuration) {
            this.wateredDuration = defWateredDuration * 1000 * 60;
        }

        this.lastWatered = lastWatered;
    }

    /**
     * Check and update plant growth progress
     */
    checkForProgress() {
        const App = globalThis.App;
        const now = Date.now();

        // Auto-water if weather effect is active
        if (App?.isWeatherEffectActive?.()) {
            this.water(now);
        }

        const { wateredDuration, deathDuration, growthDelay } = this.getStatDurations();

        this.isWatered = (now - this.lastWatered) < wateredDuration;

        // Check for death
        if (now > this.lastWatered + deathDuration + wateredDuration) {
            this.age = PLANT_AGE.dead;
            return;
        }

        // Skip if already grown or dead
        if ([PLANT_AGE.grown, PLANT_AGE.dead].includes(this.age)) return;

        // Process growth
        while (this.lastGrowthTime + growthDelay < now && this.age !== PLANT_AGE.grown) {
            this.lastGrowthTime += growthDelay;
            this.age = clamp(this.age + 1, PLANT_AGE.seedling, PLANT_AGE.grown);
        }
    }

    /**
     * Get stat durations with active buffs applied
     */
    getStatDurations() {
        const App = globalThis.App;
        const ONE_HOUR = App?.constants?.ONE_HOUR || 3600000;

        let wateredDuration = this.wateredDuration;
        if (App?.isGameplayBuffActive?.('increasedWateredDuration')) {
            wateredDuration += ONE_HOUR * 3;
        }

        let deathDuration = this.deathDuration;
        if (App?.isGameplayBuffActive?.('longerDeathDuration')) {
            deathDuration += ONE_HOUR * 8;
        }

        let growthDelay = this.growthDelay;
        if (App?.isGameplayBuffActive?.('shorterGrowthDelay')) {
            growthDelay -= ONE_HOUR * 4;
        }

        return { wateredDuration, deathDuration, growthDelay };
    }

    /**
     * Water the plant
     */
    water(now = Date.now()) {
        this.lastWatered = now;
    }

    /**
     * Check if plant is dead
     */
    get isDead() {
        return this.age === PLANT_AGE.dead;
    }

    /**
     * Create visual Object2d for the plant
     */
    createObject2d(patch) {
        const App = globalThis.App;
        const plantDefinition = this.getDefinition();

        if (!plantDefinition) return;

        let nextPatchTick = -1;
        const plant = this;

        patch.onDraw = (me) => {
            const time = App?.time || Date.now();
            if (time < nextPatchTick) return;
            nextPatchTick = time + 100;

            const target = plant.isWatered ? PATCH_IMG.wet : PATCH_IMG.normal;
            if (me.imageSrc.replace(location.href, '') === target) return;
            me.setImg(target);
        };

        const position = { x: patch.x, y: patch.y - 10 };

        const plantObject = new Object2d({
            parent: patch,
            image: App?.preloadedResources?.[App?.constants?.PLANT_SPRITESHEET],
            spritesheet: {
                ...App?.constants?.PLANT_SPRITESHEET_DIMENSIONS,
                cellNumber: plantDefinition.sprite + this.age,
            },
            ...position,
            onDraw: (me) => {
                plant.checkForProgress();
                me.spritesheet.cellNumber = plantDefinition.sprite + plant.age;
                App?.pet?.setLocalZBasedOnSelf?.(me);
            }
        });

        const statusIndicator = new Object2d({
            parent: plantObject,
            img: 'resources/img/misc/no_water_01.png',
            y: position.y + 18,
            x: position.x - 7,
            z: (App?.constants?.ACTIVE_PET_Z || 5) + 0.02,
            opacity: 0,
            onDraw: (me) => {
                if (plant.isWatered) me.opacity = 0;
                const deltaTime = App?.deltaTime || 16;
                me.opacity = lerp(me.opacity, plant.isWatered || plant.isDead ? 0 : 1, 0.001 * deltaTime);
            }
        });

        this.position = position;

        return { plant: plantObject, statusIndicator };
    }

    /**
     * Get c-sprite HTML for the plant
     */
    getCSprite() {
        const App = globalThis.App;
        return App?.getGenericCSprite?.(
            this.getDefinition().sprite + this.age,
            App?.constants?.PLANT_SPRITESHEET,
            App?.constants?.PLANT_SPRITESHEET_DIMENSIONS,
        );
    }

    getObject() { }

    /**
     * Get plant definition from definitions
     */
    getDefinition(name) {
        return Plant.getDefinitionByName(name || this.name);
    }

    /**
     * Reset plant to seedling state
     */
    _reset() {
        this.age = PLANT_AGE.seedling;
        this.lastGrowthTime = Date.now();
        this.lastWatered = Date.now() - this.wateredDuration;
    }

    // === Static Methods ===

    static getDefinitionByName(name) {
        return globalThis.App?.definitions?.plant?.[name];
    }

    static getCSprite(plantName, age = PLANT_AGE.grown, className) {
        const App = globalThis.App;
        return App?.getGenericCSprite?.(
            Plant.getDefinitionByName(plantName)?.sprite + age,
            App?.constants?.PLANT_SPRITESHEET,
            App?.constants?.PLANT_SPRITESHEET_DIMENSIONS,
            className,
            `title="${plantName.toUpperCase()}"`
        );
    }

    static getPackCSprite(plantName, age, className) {
        const plantSprite = Plant.getCSprite(plantName, PLANT_AGE.grown, className);
        return `
        <div>
            <img src="resources/img/misc/seed_pack_01.png"></img>
            ${plantSprite}
        </div>
        `;
    }
}

export default Plant;
