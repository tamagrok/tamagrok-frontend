/**
 * TamaGROK - Animal Classes
 * AnimalDefinition and Animal for companion pets
 * 
 * Dependencies: PetDefinition, Pet, Object2d, random, clamp, randomFromArray
 */

import { PetDefinition, LIFE_STAGE } from './PetDefinition.js';
import { random } from '../utils/random.js';
import { randomFromArray } from '../utils/array.js';
import { clamp } from '../utils/math.js';

/**
 * AnimalDefinition - extends PetDefinition for companion animals
 */
export class AnimalDefinition extends PetDefinition {
    constructor(config) {
        super(config);

        const App = globalThis.App;

        this.stats = {
            ...this.stats,
            wander_min: 0.1,
            wander_max: 0.2,
            speed: 0.02 + (Math.random() * 0.01),
            // Serialized stats
            current_happiness: config?.stats?.current_happiness ?? random(15, 50),
            buff: config?.stats?.buff || App?.getRandomGameplayBuff?.(),
        };

        this.lastStatsUpdate = config?.lastStatsUpdate || Date.now();
        this.spawnIndoors = config?.spawnIndoors || false;
    }

    getLifeStage() {
        return LIFE_STAGE.baby;
    }

    feed(amt) {
        this.stats.current_happiness += amt;
    }

    increaseHappiness(amt) {
        return this.feed(amt);
    }

    serialize() {
        const App = globalThis.App;
        return {
            ...(App?.minimalizePetDef?.(this.serializeStats(true)) || this.serializeStats(true)),
            lastStatsUpdate: this.lastStatsUpdate,
            spawnIndoors: this.spawnIndoors,
            stats: {
                current_happiness: this.stats.current_happiness,
                buff: this.stats.buff,
            }
        };
    }

    handleStatsUpdate() {
        const HOURS_UNTIL_LEAVE = 48;
        const now = Date.now();

        const happiness_decrease_rate = 100 / (HOURS_UNTIL_LEAVE * 3600);
        const delta = now - this.lastStatsUpdate;
        this.lastStatsUpdate = now;

        const ticks = delta / 1000;
        const happinessDecrease = happiness_decrease_rate * ticks;
        this.stats.current_happiness -= Math.abs(happinessDecrease);
        this.stats.current_happiness = clamp(this.stats.current_happiness, 0, 100);
    }

    getFullCSprite(noMargin) {
        const margin = noMargin ? 0 : 10;
        return `<c-sprite width="16" height="16" index="0" src="${this.sprite}" pos-x="0" pos-y="0" style="margin-right: ${margin}px;"></c-sprite>`;
    }

    getBuff() {
        const App = globalThis.App;
        return App?.getGameplayBuffDefinitionFromKey?.(this.stats.buff) ||
            App?.definitions?.gameplay_buffs?.increasedWateredDuration;
    }

    static calculateTimeToZero(decreaseRate) {
        const moment = globalThis.moment;
        const maxStat = 100;
        const timeToZeroMilliseconds = (maxStat / decreaseRate) * 1000;
        const duration = moment?.duration(timeToZeroMilliseconds);

        const hours = Math.floor(duration?.asHours() || 0);
        const minutes = duration?.minutes() || 0;

        console.log(`${hours}:${minutes}`);
    }
}

/**
 * Animal - extends Pet base behavior for companion pets
 * Note: This is a simplified version - full Pet class integration happens at runtime
 */
export class Animal {
    static AnimalDefinition = AnimalDefinition;

    constructor(definition, additionalProps) {
        this.definition = definition;
        this.animalDefinition = definition;
        this.petDefinition = definition;
        this.selector = 'animal';

        // Stats from definition
        this.stats = definition.stats;
        this.spritesheet = definition.spritesheet;

        // Position
        this.x = '50%';
        this.y = '100%';

        // State
        this.isMoving = false;
        this.activeMoodlets = [];

        // Apply additional props
        for (let prop in additionalProps) {
            this[prop] = additionalProps[prop];
        }
    }

    async interactWith(other, interactionConfig = {
        animation: randomFromArray(['cheering', 'shocked', 'blush', 'sitting', 'angry', 'kissing']),
        length: random(2000, 5000),
    }) {
        other.stopMove?.();
        other.triggerScriptedState?.('idle', 10000, false, true);

        this.stopMove?.();

        if (other.inverted) {
            this.targetX = other.x + this.spritesheet.cellSize;
        } else {
            this.targetX = other.x - this.spritesheet.cellSize;
        }
        this.targetY = other.y;

        this.inverted = !other.inverted;

        other.triggerScriptedState?.(interactionConfig.animation, interactionConfig.length, false, true);
        this.triggerScriptedState?.(interactionConfig.animation, interactionConfig.length, false, true);
    }

    getInteractionTarget() {
        const App = globalThis.App;
        const target = randomFromArray(
            [...(App?.spawnedAnimals || []), App?.pet]
                .filter(a => a !== this)
                .filter(a => !a?.isDuringScriptedState?.() && !a?.stats?.is_sleeping)
        );
        return target;
    }

    onDraw() {
        const App = globalThis.App;

        if (!this.currentScenePets) {
            this.currentScenePets = App?.drawer?.selectObjects('pet');
        }

        if (this.currentScenePets?.length) {
            const lastPet = this.currentScenePets[this.currentScenePets.length - 1];
            return lastPet?.setLocalZBasedOnSelf?.(this);
        }

        App?.pet?.setLocalZBasedOnSelf?.(this);
    }

    wander() {
        const App = globalThis.App;

        if (this.isMoving) {
            this.nextRandomTargetSelect = 0;
        }

        if (!this.nextRandomTargetSelect) {
            this.nextRandomTargetSelect = (App?.lastTime || Date.now()) + random(this.stats.wander_min, this.stats.wander_max) * 1000;
        }

        if ((App?.lastTime || Date.now()) > this.nextRandomTargetSelect) {
            if (this.handleAutomaticInteractions()) return;

            this.targetX = random(
                this.drawer?.getRelativePositionX(0) || 0,
                (this.drawer?.getRelativePositionX(100) || 100) - this.spritesheet.cellSize
            );

            if (!random(0, 4)) {
                this.targetX = (App?.pet?.x || 50) - this.spritesheet.cellSize;
            }

            this.targetY = this.getValidRandomYPosition();
            this.nextRandomTargetSelect = 0;
        }
    }

    getValidRandomYPosition(minY) {
        const App = globalThis.App;
        const sceneMinY = minY || App?.currentScene?.animalMinY || 88;

        return random(
            (this.drawer?.getRelativePositionX(100) || 100) - (this.spritesheet.cellSize / 2),
            (this.drawer?.getRelativePositionX(sceneMinY) || 88) - this.spritesheet.cellSize
        );
    }

    handleAutomaticInteractions() {
        const App = globalThis.App;

        if (App?.haveAnyDisplays?.()) return false;

        if ((App?.lastTime || Date.now()) > (this.nextInteractionTime || 0)) {
            const interactionTarget = this.getInteractionTarget();
            if (interactionTarget) {
                this.nextInteractionTime = (App?.lastTime || Date.now()) + random(10000, 30000);
                interactionTarget.nextInteractionTime = (App?.lastTime || Date.now()) + random(10000, 30000);
                this.interactWith(interactionTarget);
                return true;
            }
        }
        return false;
    }

    handleRandomGestures() {
        // Bad animations
        if (random(0, 100) < 10) {
            if (this.hasMoodlet('sleepy')) {
                this.triggerScriptedState?.('angry', 4000, random(20000, 30000));
                this.stopMove?.();
                return;
            }
            if (this.hasMoodlet('hungry') || this.hasMoodlet('bored')) {
                this.triggerScriptedState?.('uncomfortable', 4000, random(20000, 30000));
                this.stopMove?.();
                return;
            }
        }

        const hasBadMoodlets = ['bored', 'sleepy', 'hungry', 'sick']
            .map(moodName => this.hasMoodlet(moodName))
            .some(moodlet => moodlet);

        // Good animations
        if (!hasBadMoodlets) {
            if (random(0, 100) < 10) {
                const App = globalThis.App;
                const commonAnimations = [
                    { name: 'sitting', length: random(2000, 4000) },
                    { name: 'blush', length: random(550, 1000) },
                    { name: 'cheering', length: random(550, 1000) },
                    { name: 'shocked', length: random(450, 800) },
                ];
                const rareAnimation = [
                    { name: 'sleeping', length: random(10000, 30000) },
                ];

                let animation = randomFromArray([
                    ...commonAnimations, ...commonAnimations, ...commonAnimations,
                    ...commonAnimations, ...commonAnimations, ...commonAnimations,
                    ...commonAnimations, ...commonAnimations, ...rareAnimation,
                ]);

                if (App?.pet?.stats?.is_sleeping) {
                    animation = { name: 'sleeping', length: random(10000, 30000) };
                }

                this.triggerScriptedState?.(animation.name, animation.length, random(10000, 20000));
                this.stopMove?.();
            } else if (random(0, 105) < 3) {
                this.jump?.(0.28, true);
            }
        }
    }

    statsManager() {
        this.animalDefinition.handleStatsUpdate();
    }

    handleWants() { }
    sleep() { }

    hasMoodlet(mood) {
        return this.activeMoodlets.indexOf(mood) >= 0;
    }

    stopMove() {
        this.targetX = undefined;
        this.targetY = undefined;
    }
}

export default Animal;
