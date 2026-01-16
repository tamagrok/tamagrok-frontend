/**
 * TamaGROK - Pet Class (Modular)
 * Main game entity that extends Object2d for visual representation
 * Handles pet behavior, animations, stats, and interactions
 * 
 * Dependencies: Object2d, App (global), PetDefinition
 */

import { Object2d } from '../core/Object2d.js';
import { PetDefinition, LIFE_STAGE, GHOST_TYPE } from './PetDefinition.js';
import { random, randomFromArray } from '../utils/random.js';
import { clamp } from '../utils/math.js';
import { lerp } from '../utils/math.js';

/**
 * Pet class - the main active game entity
 * Extends Object2d for rendering and adds behavior, stats, and animation systems
 */
export class Pet extends Object2d {
    // Basic init
    defaultElevation = -20;
    y = '100%';
    z = 4; // App.constants.NPC_PET_Z default
    additionalY = this.defaultElevation;
    animation = {
        currentFrame: 0,
        nextFrameTime: 0,
        set: null,
    };
    scriptedEventCooldowns = {};
    state = 'idle';
    activeMoodlets = [];
    animObjectsQueue = [];
    accessoryObjects = [];
    castShadow = true;
    speedOverride = 0;
    additionalAccessories = [];

    constructor(petDefinition, additionalProps) {
        const App = globalThis.App;

        // Ensure sprite exists
        const spriteToUse = petDefinition.spriteSkin || petDefinition.sprite || 'resources/img/character/chara_1b.png';
        const image = App?.getPreloadedResource?.(spriteToUse);

        const config = {
            image,
            spritesheet: petDefinition.spritesheet,
        };
        super(config);

        this.petDefinition = petDefinition;
        this.stats = this.petDefinition.stats;
        this.inventory = this.petDefinition.inventory;
        this.animations = this.petDefinition.animations;
        this.additionalY += this.petDefinition.spritesheet.offsetY || 0;
        this.z = App?.constants?.NPC_PET_Z || 4;

        this.selector = 'pet';

        for (let prop in additionalProps) {
            this[prop] = additionalProps[prop];
        }

        this.createOverlays();
        this.equipAccessories();
        this.handleGhost();
    }

    createOverlays() {
        const App = globalThis.App;

        this.needsToiletOverlay = new Object2d({
            parent: this,
            img: 'resources/img/misc/needstoilet_01.png',
            x: 0,
            y: 0,
            width: this.petDefinition.spritesheet.cellSize,
            height: this.petDefinition.spritesheet.cellSize,
            hidden: true,
            onDraw: (overlay) => {
                overlay.mimicParent?.(['inverted', 'upperHalfOffsetY']);
                Object2d.animations?.flip?.(overlay, 250);
            }
        });

        this.dirtyOverlay = new Object2d({
            parent: this,
            img: 'resources/img/misc/stinky_01.png',
            x: 0,
            y: 0,
            width: this.petDefinition.spritesheet.cellSize,
            height: this.petDefinition.spritesheet.cellSize,
            hidden: true,
            onDraw: (overlay) => {
                overlay.mimicParent?.(['inverted', 'upperHalfOffsetY']);
                Object2d.animations?.flip?.(overlay, 300);
            }
        });

        this.shadowOverlay = new Object2d({
            parent: this,
            img: 'resources/img/misc/shadow_01.png',
            width: this.petDefinition.spritesheet.cellSize,
            height: this.petDefinition.spritesheet.cellSize,
            z: 4.89,
            hidden: !this.castShadow,
            onDraw: (overlay) => {
                overlay.hidden = !this.castShadow;
                overlay.x = this.x;

                if (App?.currentScene?.noShadows) {
                    overlay.y = -9999;
                    return;
                }

                if (this.staticShadow === undefined && this.isMainPet !== undefined) {
                    if (this.isMainPet) this.staticShadow = false;
                    else this.staticShadow = true;
                }

                if (this.staticShadow) {
                    overlay.y = this.y + this.additionalY + Math.ceil(this.spritesheet.cellSize / 2.1);
                    return;
                }

                overlay.y = 96 + this.additionalY + (App?.currentScene?.shadowOffset || 0) + (this.shadowOffset || 0);
                const distanceToCaster = overlay.y - this.y;
                overlay.scale = 1 - ((distanceToCaster + 4) * 0.01);
            }
        });

        this.sicknessOverlay = new Object2d({
            parent: this,
            img: 'resources/img/misc/sickness_overlay_01.png',
            x: 0,
            y: 0,
            hidden: true,
            z: (App?.constants?.ACTIVE_PET_Z || 5) + 0.1,
            onDraw: (overlay) => {
                Object2d.animations?.flip?.(overlay, 750);
            }
        });

        this.misbehavingOverlay = new Object2d({
            parent: this,
            img: 'resources/img/misc/misbehaving_01.png',
            x: 0,
            y: 0,
            invisible: true,
            z: (App?.constants?.ACTIVE_PET_Z || 5) + 0.1,
            onDraw: (overlay) => {
                overlay.invisible = !overlay.parent?.stats?.is_misbehaving;
                overlay.mimicParent?.(['inverted', 'upperHalfOffsetY']);
                overlay.x -= (overlay.parent?.spritesheet?.offsetY / 2) || 0;
                Object2d.animations?.pulseScale?.(overlay, 0.01, 0.05);
            }
        });
    }

    equipAccessories() {
        const App = globalThis.App;
        const ACCESSORY_CELL_SIZE = 64;
        const ADULT_BASE_SIZE = this.petDefinition.spritesheetDefinitions?.[LIFE_STAGE.adult]?.cellSize ?? 32;
        const OVERLAY_SCALE = (this.petDefinition.spritesheet.cellSize / ADULT_BASE_SIZE) || 1;

        const overlayOffset = {
            x: (ACCESSORY_CELL_SIZE - this.spritesheet.cellSize) / 2,
            y: (ACCESSORY_CELL_SIZE - this.spritesheet.cellSize) / 2,
        };

        // Remove old accessories
        this.accessoryObjects.forEach(accessoryObject => accessoryObject?.removeObject?.());
        this.accessoryObjects = [];

        const accessoriesToEquip = [
            ...(this.petDefinition.accessories || []),
            ...this.additionalAccessories
        ];

        if (!accessoriesToEquip) return;

        accessoriesToEquip.forEach((accName) => {
            const accessory = App?.definitions?.accessories?.[accName];
            if (!accessory) return;

            const accessoryObject =
                accessory.createFn
                    ? accessory.createFn(this)
                    : new Object2d({
                        parent: this,
                        img: accessory.image,
                        z: accessory.front ? (this.z + 0.1) || 5.1 : (this.z - 0.1) || 4.9,
                        scale: 1,
                        spritesheet: {
                            cellNumber: 1,
                            cellSize: ACCESSORY_CELL_SIZE,
                            rows: 4,
                            columns: 4,
                        },
                        onDraw: accessory.onDrawOverride ?? ((overlay) => {
                            overlay.mimicParent?.();
                            overlay.scale = overlay.scale * (OVERLAY_SCALE);
                            overlay.x -= overlayOffset.x;
                            overlay.y -= overlayOffset.y;
                            accessory.onDraw?.(overlay);
                        })
                    });

            this.accessoryObjects.push(accessoryObject);
        });
    }

    handleGhost() {
        if (this.animations._moving) {
            this.animations.moving = this.animations._moving;
        }

        if (!this.stats.is_ghost) return;

        const isDevilGhostType = this.stats.is_ghost === GHOST_TYPE.devil;

        this.castShadow = false;
        this.opacity = 0.7;
        this.additionalAccessories = isDevilGhostType
            ? ['monster wings', 'demon horns']
            : ['angel wings', 'angel halo'];
        this.showOutline?.(isDevilGhostType ? '#B51919' : '#F9E07B', true);

        this.equipAccessories();
        this.animations._moving = this.animations.moving;
        this.animations.moving = this.animations.idle_side;

        // Bobbing animation
        const bobStoppingStates = ['eating', 'sitting', 'kissing'];
        const initialAdditionalY = this.additionalY;
        let animationFloat = Math.random() * Math.PI;
        const App = globalThis.App;

        this.onDraw = (me) => {
            const floatSpeed = me.isMoving ? 0.0075 : 0.005;
            animationFloat += floatSpeed * (App?.deltaTime || 16);
            if (animationFloat > (App?.PI2 || Math.PI * 2)) animationFloat = 0;
            me._ghostAnimationFloat = animationFloat;

            me.additionalY = bobStoppingStates.includes(App?.pet?.state || 'idle')
                ? initialAdditionalY
                : initialAdditionalY - 3 - Math.sin(animationFloat) * 3;
        };
    }

    onLateDraw() {
        this.behavior();
    }

    behavior() {
        const App = globalThis.App;
        this.isMainPet = this === App?.pet;

        if (this.stats.is_dead) return this.handleDead();
        if (this.stats.is_egg) return this.handleEgg();

        this.think();
        this.moveToTarget?.(this.speedOverride || this.stats.speed);
        this.stateManager();
        this.handleAnimation();

        Object2d.animations?.pixelBreath?.(this);
    }

    handleWants() {
        const App = globalThis.App;
        if (!this.isMainPet || App?.haveAnyDisplays?.()) return;

        const { current_want } = this.stats;
        if (current_want?.pendingFulfilled) {
            this.showThought?.(App?.constants?.WANT_TYPES?.fulfilled);
            current_want.pendingFulfilled = null;
        }

        if ((App?.fullTime || Date.now()) > (current_want?.next_refresh_ms || 0)) {
            App?.petDefinition?.refreshWant?.();
            App?.pet?.showCurrentWant?.();
        }
    }

    handleDead() {
        const App = globalThis.App;
        const me = this;
        this.x = -600;

        App?.toggleGameplayControls?.(false, () => {
            const handleReceiveEgg = () => {
                const lastPet = App.petDefinition;
                App?.pet?.removeObject?.();

                const PET_BABY_CHARACTERS = globalThis.PET_BABY_CHARACTERS || [];
                const getRandomName = globalThis.getRandomName || (() => 'Pet');

                App.petDefinition = new PetDefinition({
                    name: getRandomName(),
                    sprite: randomFromArray(PET_BABY_CHARACTERS),
                }).setStats({ is_egg: true });

                App.petDefinition.inventory = lastPet.inventory;
                App.petDefinition.stats.gold = lastPet.stats.gold;
                App.petDefinition.deceasedPredecessors = [
                    ...(lastPet.deceasedPredecessors || []),
                    {
                        birthday: lastPet.birthday,
                        family: lastPet.family,
                        sprite: lastPet.sprite,
                        name: lastPet.name,
                    }
                ];

                App.pet = App?.createActivePet?.(App.petDefinition);
                setTimeout(() => {
                    globalThis.Activities?.playEggUfoAnimation?.(() => App?.handlers?.show_set_pet_name_dialog?.());
                }, 100);
                App?.setScene?.(App?.scene?.home);
                App?.toggleGameplayControls?.(true);
            };

            if (App?.pet?.stats?.is_revived_once) {
                App?.displayConfirm?.(`Do you want to receive a new egg?`, [
                    { name: 'yes', onclick: handleReceiveEgg },
                    { name: 'no', class: 'back-btn', onclick: () => { } },
                ], false);
            } else {
                const revivalPrice = clamp(
                    Math.floor(App?.pet?.stats?.gold / 2),
                    App?.constants?.MIN_REVIVE_GOLDS || 50,
                    App?.constants?.MAX_REVIVE_GOLDS || 500
                );
                App?.displayConfirm?.(`<b>${App?.petDefinition?.name}</b> is dead but you can choose to revive them only <b>once</b>, do you want to revive them?`, [
                    {
                        name: `revive ($${revivalPrice})`,
                        onclick: () => {
                            if (App?.pay?.(revivalPrice)) {
                                globalThis.Activities?.revive?.();
                                return false;
                            }
                            return true;
                        }
                    },
                    { name: 'get a new egg', onclick: handleReceiveEgg },
                    { name: 'back', class: 'back-btn', onclick: () => { } }
                ]);
            }
        });

        if (!this.ghostObject) {
            this.ghostObject = new Object2d({
                img: 'resources/img/misc/ghost_01.png',
                x: 0,
                y: -5,
                onDraw: (ghostObject) => {
                    Object2d.animations?.bob?.(ghostObject, 0.001, 0.1);
                    Object2d.animations?.flip?.(ghostObject, 1500);

                    if (!App?.pet?.stats?.is_dead) {
                        ghostObject.removeObject?.();
                        delete me.ghostObject;
                    }
                }
            });

            App?.setScene?.(App?.scene?.graveyard);
        }
    }

    handleEgg() {
        const App = globalThis.App;
        this.x = -600;

        App?.toggleGameplayControls?.(false, () => {
            App?.displayPopup?.('Wait for your egg to hatch');
        });

        const getEggSpritesheet = () => {
            if (this.stats.is_ghost === GHOST_TYPE.angel)
                return 'resources/img/misc/egg_angel_01.png';

            if (this.stats.is_ghost === GHOST_TYPE.devil)
                return 'resources/img/misc/egg_devil_01.png';

            return 'resources/img/misc/egg_normal_01.png';
        };

        if (!this.eggObject) {
            console.log('[Pet.handleEgg] Creating eggObject...');
            this.eggStartTime = Date.now();
            this.hatchTime = this.eggStartTime + random(280000, 300000); // 280-300 seconds
            this.eggObject = new Object2d({
                img: getEggSpritesheet(),
                spritesheet: {
                    cellSize: 16,
                    rows: 1,
                    columns: 2,
                    cellNumber: 1
                },
                x: '50%',
                y: '80%',
            });
            console.log('[Pet.handleEgg] eggObject created:', this.eggObject);
            console.log('[Pet.handleEgg] eggObject.image:', this.eggObject.image);
            console.log('[Pet.handleEgg] eggObject.image.naturalWidth:', this.eggObject.image?.naturalWidth);
            console.log('[Pet.handleEgg] eggObject.spritesheet:', this.eggObject.spritesheet);
            this.eggMotionFloat = 0;
            this.eggMotionFloatSpeed = 0.001;
            return;
        }

        this.eggMotionFloatSpeed = clamp(this.eggMotionFloatSpeed + (0.000001 * (App?.deltaTime || 16)), 0, 0.02);
        this.eggMotionFloat += this.eggMotionFloatSpeed * (App?.deltaTime || 16);
        const motion = Math.sin(this.eggMotionFloat);

        if (this.eggMotionFloatSpeed === 0.02) {
            this.eggObject.spritesheet.cellNumber = 2;
        }
        this.eggObject.x = 40 + (motion * 1.5);

        if (Date.now() > this.hatchTime) {
            this.stats.is_egg = false;
            App?.setScene?.(App?.scene?.home);
            App?.toggleGameplayControls?.(true);
            this.eggObject?.removeObject?.();
            this.eggObject = null;
            this.triggerScriptedState('uncomfortable', 5000);
        }
    }

    _switchScene(scene) {
        const App = globalThis.App;
        this.y = '100%';
        this.x = '50%';

        switch (scene) {
            case 'house':
                App?.background?.setImg?.('resources/img/background/house/01.jpg');
                break;
            case 'kitchen':
                App?.background?.setImg?.('resources/img/background/house/kitchen_01.png');
                if (App?.foods) {
                    App.foods.x = 40;
                    App.foods.y = 58;
                }
                this.x = 62;
                this.y = 74;
                break;
            case 'park':
                App?.background?.setImg?.('resources/img/background/outside/park_01.png');
                break;
        }
    }

    sleep() {
        const App = globalThis.App;
        if (this.stats.is_sleeping || App?.currentScene !== App?.scene?.home) return;
        this.stopMove?.();
        this.x = '50%';
        if (this.stats.is_misbehaving || (this.hasMoodlet('rested') && !App?.isSleepHour?.())) {
            this.playRefuseAnimation();
            return;
        }
        this.stats.is_sleeping = true;
    }

    feed(foodSpriteCellNumber, value, type, forced, onEndFn) {
        const App = globalThis.App;
        const me = this;

        if (!type) type = 'food';

        App?.toggleGameplayControls?.(false, () => {
            this.stopScriptedState();
        });
        this.stopMove?.();

        const refuse = () => {
            me.playRefuseAnimation();
            App?.setScene?.(App?.scene?.home);
            if (App?.uiFood) App.uiFood.style.visibility = 'hidden';
            App?.toggleGameplayControls?.(true);
            return false;
        };

        const shouldRefuse = () => {
            switch (type) {
                case "food":
                    if (this.hasMoodlet('full')) return true;
                    break;
            }

            if (this.stats.is_misbehaving && (this.stats.current_hunger > this.stats.max_hunger / 2)) {
                if (random(0, 100) >= 10) return true;
            }

            // Check for over feeding the same item
            const reFedAmount = (this.petDefinition.stats.last_eaten || []).reduce(
                (sum, current) => current === foodSpriteCellNumber ? sum + 1 : sum,
                0
            );

            const isMilk = foodSpriteCellNumber === App?.definitions?.food?.['milk']?.sprite;
            if (reFedAmount >= (App?.constants?.FEEDING_PICKINESS?.refeedingTolerance || 3) && type !== 'med' && !isMilk) {
                this.showThought?.('thought_vomit');
                return true;
            }

            return false;
        };

        const wantedFoodItem = App?.definitions?.food?.[this.stats.current_want?.item];
        if (this.petDefinition.checkWant?.(foodSpriteCellNumber === wantedFoodItem?.sprite, App?.constants?.WANT_TYPES?.food)) {
            forced = true;
        }

        if (!forced) {
            if (shouldRefuse()) return refuse();
        }

        // Keep track of last X consumed items
        this.petDefinition.stats.last_eaten = [
            foodSpriteCellNumber,
            ...(this.petDefinition.stats.last_eaten || [])
        ].slice(0, App?.constants?.FEEDING_PICKINESS?.bufferSize || 5);

        globalThis.Missions?.done?.(globalThis.Missions?.TYPES?.food);

        let baseFoodSpriteIndex = foodSpriteCellNumber - 1;
        let foodSpriteIndex = baseFoodSpriteIndex;
        let lastFoodSpriteIndexChangeMs = App?.time || Date.now();

        if (App?.uiFood) {
            App.uiFood.style.visibility = 'visible';
            App.uiFood.setAttribute('index', foodSpriteCellNumber - 1);
        }

        this.inverted = false;
        this.stats.current_hunger += (value || 0);

        App?.setScene?.(App?.scene?.kitchen);

        this.triggerScriptedState('eating', 4000, null, true, () => {
            switch (type) {
                case "med":
                    this.playCheeringAnimationIfTrue(this.hasMoodlet('healthy'), () => {
                        App?.setScene?.(App?.scene?.home);
                        App?.toggleGameplayControls?.(true);
                    });
                    break;
                default:
                    const end = (noLongerHungry) => {
                        App?.closeAllDisplays?.();
                        App?.toggleGameplayControls?.(true);
                        App?.setScene?.(App?.scene?.home);
                        onEndFn?.(noLongerHungry);
                    };
                    if (this.hasMoodlet('full')) {
                        App?.toggleGameplayControls?.(false);
                        this.playCheeringAnimation(() => { end(true); });
                    } else end();
                    break;
            }
            if (App?.uiFood) App.uiFood.style.visibility = 'hidden';
        }, () => {
            if ((App?.time || Date.now()) - lastFoodSpriteIndexChangeMs > 1200) {
                lastFoodSpriteIndexChangeMs = App?.time || Date.now();
                foodSpriteIndex = clamp(foodSpriteIndex + 1, baseFoodSpriteIndex, baseFoodSpriteIndex + 2);
                if (App?.uiFood) App.uiFood.setAttribute('index', foodSpriteIndex);
            }
        });

        return true;
    }

    playCheeringAnimationIfTrue(requirement, onEndFn) {
        if (requirement)
            this.playCheeringAnimation(onEndFn);
        else
            if (onEndFn) onEndFn();
    }

    playCheeringAnimation(onEndFn, noSoundAndIcon, ms = 2000) {
        this.stopMove?.();
        if (!noSoundAndIcon) setTimeout(() => this.playSound('resources/sounds/cheer_success.ogg', true));
        const stateName = !noSoundAndIcon ? 'cheering_with_icon' : 'cheering';
        this.triggerScriptedState(stateName, ms, null, true, () => {
            if (onEndFn) onEndFn();
        });
    }

    playRefuseAnimation(onEndFn) {
        this.stopMove?.();
        this.triggerScriptedState('refuse', 2000, null, true, () => {
            if (onEndFn) onEndFn();
        });
    }

    playAngryAnimation(onEndFn) {
        this.stopMove?.();
        this.triggerScriptedState('angry', 2000, null, true, () => {
            if (onEndFn) onEndFn();
        });
    }

    playUncomfortableAnimation(onEndFn) {
        this.stopMove?.();
        this.triggerScriptedState('uncomfortable', 2000, null, true, () => {
            if (onEndFn) onEndFn();
        });
    }

    attemptMisbehave(forced) {
        const App = globalThis.App;
        const shouldAllow = ((App?.fullTime || Date.now()) - this.stats.last_time_misbehave_attempted) > (App?.constants?.ONE_HOUR || 3600000) * 6;
        if (!shouldAllow && !forced) return;
        this.stats.last_time_misbehave_attempted = App?.fullTime || Date.now();

        let startingChance = 1;
        switch (this.petDefinition.lifeStage) {
            case LIFE_STAGE.teen:
                startingChance = 18; break;
            case LIFE_STAGE.child:
                startingChance = 9; break;
            case LIFE_STAGE.baby:
                startingChance = 5; break;
        }

        const helperDisciplineAdd = (100 - this.stats.current_discipline) / 2.8;
        if (random(startingChance, this.stats.max_discipline) > (this.stats.current_discipline + helperDisciplineAdd)) {
            this.stats.is_misbehaving = true;
        }
    }

    praise() {
        const App = globalThis.App;
        this.stopMove?.();
        App?.reloadScene?.();

        if (!this.stats.is_misbehaving) {
            const shouldIncreaseDiscipline = ((App?.fullTime || Date.now()) - this.stats.last_time_praise_given) > (App?.constants?.ONE_MINUTE || 60000) * 7;
            if (shouldIncreaseDiscipline) {
                this.stats.last_time_praise_given = App?.fullTime || Date.now();
                globalThis.Activities?.task_nonSwayingFloatingObjects?.(10, ['resources/img/misc/arrow_up_green_01.png'], [100, 150]);
                this.stats.current_discipline += random(1, 6);
                App?.save?.();
            }
            this.playCheeringAnimation(false, !shouldIncreaseDiscipline);
        } else {
            const me = this;
            this.triggerScriptedState('shocked', random(-200, 500), null, true, () => me.playCheeringAnimation(false, true));
            if (!this.stats.current_want?.type) {
                this.petDefinition.refreshWant?.();
                this.showCurrentWant?.();
            }
            this.stats.current_discipline -= random(1, 4);
        }
    }

    scold() {
        const App = globalThis.App;
        this.stopMove?.();
        App?.reloadScene?.();

        if (this.stats.is_misbehaving) {
            const isSuccessful = random(0, 4) > 0;
            if (isSuccessful) {
                this.stats.current_discipline += random(1, 4);
                this.stats.is_misbehaving = false;
                this.triggerScriptedState('mild_uncomfortable', 2000, null, true);
                globalThis.Activities?.task_nonSwayingFloatingObjects?.(10, ['resources/img/misc/arrow_up_green_01.png'], [100, 150]);
                setTimeout(() => this.playSound('resources/sounds/cheer_success.ogg', true));
            } else this.playRefuseAnimation();
        } else {
            this.playUncomfortableAnimation();
            if (!random(0, 3)) {
                this.petDefinition.adjustCare?.(false);
                setTimeout(() => this.showThought?.('thought_heart_broken'));
            } else {
                setTimeout(() => this.activeBubble?.removeObject?.());
            }
            this.stats.current_fun -= random(4, 10);
            this.stats.current_discipline -= random(0, 2);
        }
    }

    think() {
        const App = globalThis.App;

        if (!this.nextThinkTime) {
            this.nextThinkTime = (App?.lastTime || Date.now()) + 500;
        } else if (this.nextThinkTime < (App?.lastTime || Date.now())) {
            this.nextThinkTime = 0;
            return;
        } else {
            return;
        }

        this.statsManager();

        if (this.state == 'sleeping') return;

        if (!this.isDuringScriptedState()) {
            this.wander();
            this.handleRandomGestures();
            this.handleWants();
            this.handleRandomSentences();
        }
    }

    handleRandomSentences() {
        const App = globalThis.App;
        if (!this.isMainPet) return;
        if (this.stats.current_expression < 20) return;

        const me = this;
        const now = App?.time || Date.now();
        const setNextTime = (time) => {
            me.nextRandomSentenceTime = time ?? now + (App?.constants?.ONE_MINUTE || 60000) * random(1, 5);
        };

        if (!this.nextRandomSentenceTime) setNextTime((App?.constants?.ONE_SECOND || 1000) * random(30, 180));

        if (this.nextRandomSentenceTime < now) {
            setNextTime();
            if (!this.nextRandomSentenceQueued) {
                this.nextRandomSentenceQueued = true;
                App?.queueEvent?.(() => {
                    const generateRandomSentence = globalThis.generateRandomSentence || (() => 'Hello!');
                    me.say?.(generateRandomSentence());
                    me.nextRandomSentenceQueued = false;
                });
            }
        }
    }

    handleRandomGestures() {
        const App = globalThis.App;
        if ((App?.time || 0) < 5000) return false;

        // Bad animations
        if (random(0, 100) < 10) {
            if (this.hasMoodlet('sleepy')) {
                this.triggerScriptedState('angry', 4000, random(20000, 30000));
                this.stopMove?.();
                return;
            }
            if (this.hasMoodlet('hungry') || this.hasMoodlet('bored')) {
                this.triggerScriptedState('uncomfortable', 4000, random(20000, 30000));
                this.stopMove?.();
                return;
            }
            if (this.stats.is_misbehaving) {
                switch (random(0, 1)) {
                    case 0:
                        this.triggerScriptedState('uncomfortable', 4000, random(20000, 30000));
                        break;
                    case 1:
                        this.triggerScriptedState('angry', 4000, random(20000, 30000));
                        break;
                }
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
                let animations = [
                    { name: 'sitting', length: random(2000, 4000) },
                    { name: 'blush', length: random(550, 1000) },
                    { name: 'cheering', length: random(550, 1000) },
                    { name: 'shocked', length: random(450, 800) },
                ];
                let animation = randomFromArray(animations);
                this.triggerScriptedState(animation.name, animation.length, random(10000, 20000));
                this.stopMove?.();
            } else if (random(0, 105) < 3 && this.isMainPet) {
                this.jump();
            }
        }
    }

    statsManager(isOfflineProgression, hour) {
        const App = globalThis.App;
        if (!this.isMainPet || this.stats.is_dead) return;

        hour = hour ?? App?.hour ?? new Date().getHours();

        let stats = this.stats;
        const previousStats = Object.assign({}, this.stats);

        let depletion_mult = 1, offlineAndIsNight = false;
        if (isOfflineProgression) {
            depletion_mult = 0.25;
            if (App?.isSleepHour?.(hour)) {
                offlineAndIsNight = true;
                depletion_mult = 0.05;
            }
        } else {
            this.attemptMisbehave();
        }

        switch (this.petDefinition.lifeStage) {
            case LIFE_STAGE.baby: depletion_mult *= 1.65; break;
            case LIFE_STAGE.child: depletion_mult *= 1.46; break;
            case LIFE_STAGE.teen: depletion_mult *= 1.3; break;
        }

        if (this.stats.is_at_parents) {
            if ((hour < (App?.constants?.PARENT_DAYCARE_START || 9) || hour >= (App?.constants?.PARENT_DAYCARE_END || 18))) {
                if (!isOfflineProgression) {
                    globalThis.Activities?.stayAtParents?.(true);
                }
                this.stats.is_at_parents = false;
            }
        }
        if (!offlineAndIsNight && this.stats.is_at_parents) depletion_mult = -0.1;
        if (this.stats.is_at_vacation) depletion_mult = -0.1;

        let hunger_depletion_rate = stats.hunger_depletion_rate * depletion_mult;
        let sleep_depletion_rate = stats.sleep_depletion_rate * depletion_mult;
        let fun_depletion_rate = stats.fun_depletion_rate * depletion_mult;
        let bladder_depletion_rate = stats.bladder_depletion_rate * depletion_mult;
        let health_depletion_rate = stats.health_depletion_rate * depletion_mult;
        let cleanliness_depletion_rate = stats.cleanliness_depletion_rate * depletion_mult;
        let discipline_depletion_rate = this.stats.is_at_vacation ? 0 : stats.discipline_depletion_rate;

        let max_death_tick = stats.max_death_tick;
        switch (this.petDefinition.lifeStage) {
            case LIFE_STAGE.baby:
                max_death_tick = stats.baby_max_death_tick;
                break;
            case LIFE_STAGE.child:
                max_death_tick = stats.child_max_death_tick;
                break;
            case LIFE_STAGE.teen:
                max_death_tick = stats.teen_max_death_tick;
                break;
        }

        if (isOfflineProgression) {
            sleep_depletion_rate /= 2;
        }

        // Sleeping case
        if (this.stats.is_sleeping || offlineAndIsNight) {
            let sleepAdditionalDepletionMult = 1;
            if (offlineAndIsNight) sleepAdditionalDepletionMult = 2;
            sleep_depletion_rate = -stats.sleep_replenish_rate * sleepAdditionalDepletionMult;
        }

        // Clamping between 0 and max
        stats.current_hunger = clamp(stats.current_hunger, 0, stats.max_hunger);
        stats.current_sleep = clamp(stats.current_sleep, 0, stats.max_sleep);
        stats.current_fun = clamp(stats.current_fun, 0, stats.max_fun);
        stats.current_bladder = clamp(stats.current_bladder, 0, stats.max_bladder);
        stats.current_health = clamp(stats.current_health, 0, stats.max_health);
        stats.current_cleanliness = clamp(stats.current_cleanliness, 0, stats.max_cleanliness);
        stats.current_discipline = clamp(stats.current_discipline, 0, stats.max_discipline);

        // Depletion
        stats.current_hunger -= hunger_depletion_rate;
        if (stats.current_hunger <= 0) stats.current_hunger = 0;

        stats.current_sleep -= sleep_depletion_rate;
        if (stats.current_sleep <= 0) {
            stats.current_sleep = 0;
            if (App?.currentScene === App?.scene?.home) {
                this.stats.is_sleeping = true;
            }
        }

        stats.current_fun -= fun_depletion_rate;
        if (stats.current_fun <= 0) stats.current_fun = 0;

        stats.current_bladder -= bladder_depletion_rate;
        if (stats.current_bladder <= 0) {
            stats.current_bladder = stats.max_bladder;
            if (!stats.is_potty_trained) {
                if (!this.stats.has_poop_out) this.stats.has_poop_out = 1;
                else this.stats.has_poop_out += 1;
            } else if (!isOfflineProgression) {
                App?.queueEvent?.(() => {
                    globalThis.Activities?.poop?.(true);
                }, 'poop');
            }
        }

        // Spawning poop objects
        const spawnedPoopObjects = App?.drawer?.selectObjects?.('poop') || [];
        const poopObjectsToBeSpawned = this.stats.has_poop_out - spawnedPoopObjects.length;
        if (
            poopObjectsToBeSpawned > 0
            && spawnedPoopObjects.length < (App?.constants?.POOP_POSITIONS?.length || 3)
            && !this.isDuringScriptedState()
        ) {
            for (let i = 0; i < poopObjectsToBeSpawned; i++) {
                const position = App?.constants?.POOP_POSITIONS?.at(i + spawnedPoopObjects.length);
                if (!position) break;
                new Object2d({
                    image: App?.preloadedResources?.["resources/img/misc/poop.png"],
                    ...position,
                    selector: 'poop',
                    onDraw: (me) => {
                        Object2d.animations?.flip?.(me, 300);
                    }
                });
            }
        }

        if (this.needsToiletOverlay) {
            this.needsToiletOverlay.hidden = stats.current_bladder > stats.max_bladder / 4;
        }

        stats.current_cleanliness -= cleanliness_depletion_rate;
        if (stats.current_cleanliness <= 0) stats.current_cleanliness = 0;

        if (this.dirtyOverlay) {
            if (stats.current_cleanliness <= 25) {
                this.dirtyOverlay.hidden = false;
            } else {
                this.dirtyOverlay.hidden = true;
            }
        }

        if (this.stats.has_poop_out || (this.dirtyOverlay && !this.dirtyOverlay.hidden)) {
            stats.current_health -= health_depletion_rate * stats.health_depletion_mult;
            stats.current_cleanliness -= cleanliness_depletion_rate * stats.cleanliness_depletion_mult;
        }

        if (stats.current_health <= 0) stats.current_health = 0;

        stats.current_discipline -= discipline_depletion_rate;
        if (stats.current_discipline <= 0) {
            stats.current_discipline = 0;
            stats.is_misbehaving = true;
        }

        if (
            stats.current_health <= 0 &&
            stats.current_cleanliness <= 0 &&
            stats.current_fun <= 0 &&
            stats.current_hunger <= 0 &&
            !stats.is_ghost
        ) stats.current_death_tick -= stats.death_tick_rate;
        else stats.current_death_tick = max_death_tick;

        if (stats.current_death_tick <= 0) {
            App.pet.stats.is_dead = true;
        }

        if (this.sicknessOverlay) {
            this.sicknessOverlay.hidden = stats.current_death_tick >= max_death_tick / 2;
        }

        // Care rating check
        if (App?.temp) {
            if (App.temp.sessionCareRatingReduceCooldownTicks == null) {
                App.temp.sessionCareRatingReduceCooldownTicks = 0;
            }
        }

        const careAffectingStats = ['current_health', 'current_fun', 'current_hunger', 'current_cleanliness'];

        careAffectingStats.forEach(statName => {
            if (
                previousStats[statName] != 0
                && this.stats[statName] == 0
                && !isOfflineProgression
            ) {
                if (App?.temp) {
                    App.temp.sessionCareRatingReduceCooldownTicks--;
                    if (App.temp.sessionCareRatingReduceCooldownTicks <= 0) {
                        App.temp.sessionCareRatingReduceCooldownTicks = 2;
                        this.petDefinition.adjustCare?.(false);
                        stats.current_discipline -= random(2, 10);
                    }
                }
            }
        });

        const areAllStatsEmpty = careAffectingStats.every(statName => this.stats[statName] <= 0);
        if (areAllStatsEmpty) {
            this.stats.current_care = 1;
            this.petDefinition.adjustCare?.(false);
        }

        // Increasing care
        const careIncreaseThreshold = this.stats.hunger_satisfaction || 85;
        const eligibleForCareIncrease = careAffectingStats.every(statName => this.stats[statName] > careIncreaseThreshold);
        const shouldResetCareIncreaseFlag = careAffectingStats.some(statName => this.stats[statName] < 65);

        if (eligibleForCareIncrease) {
            if (this.stats.should_care_increase) {
                this.stats.should_care_increase = false;
                this.petDefinition.adjustCare?.(true);
            }
        } else if (shouldResetCareIncreaseFlag) {
            this.stats.should_care_increase = true;
        }

        // Moodlets
        this.triggerMoodlet(stats.current_hunger, stats.hunger_min_desire, 'hungry', stats.hunger_satisfaction, 'full');
        this.triggerMoodlet(stats.current_sleep, stats.sleep_min_desire, 'sleepy', stats.sleep_satisfaction, 'rested');
        this.triggerMoodlet(stats.current_fun, stats.fun_min_desire, 'bored', stats.fun_satisfaction, 'amused');
        this.triggerMoodlet(stats.current_health, stats.max_health * 0.25, 'sick', stats.max_health * 0.8, 'healthy');
    }

    triggerMoodlet(current, min, minName, max, maxName) {
        if (current < min) {
            this.addMoodlet(minName);
        } else {
            this.removeMoodlet(minName);
        }

        if (current > max) {
            this.addMoodlet(maxName);
        } else {
            this.removeMoodlet(maxName);
        }
    }

    addMoodlet(mood) {
        if (this.activeMoodlets.indexOf(mood) >= 0) return;
        this.activeMoodlets.push(mood);
        return true;
    }

    removeMoodlet(mood) {
        let index = this.activeMoodlets.indexOf(mood);
        if (index == -1) return;
        this.activeMoodlets.splice(index, 1);
        return true;
    }

    hasMoodlet(mood) {
        return this.activeMoodlets.indexOf(mood) >= 0;
    }

    triggerScriptedState(state, length, cooldown, forced, onEndFn, driverFn) {
        const App = globalThis.App;

        return new Promise((resolve, reject) => {
            if (!forced) {
                if (this.scriptedEventTime) {
                    return resolve();
                }

                if (this.scriptedEventCooldowns[state]) {
                    if (this.scriptedEventCooldowns[state] > (App?.lastTime || Date.now())) {
                        return resolve();
                    }
                }
            }

            if (cooldown) {
                this.scriptedEventCooldowns[state] = (App?.lastTime || Date.now()) + cooldown;
            }

            this.scriptedEventTime = (App?.lastTime || Date.now()) + length;
            this.scriptedEventOnEndFn = (...args) => {
                if (typeof onEndFn === "function") onEndFn(...args);
                onEndFn = null;
                resolve();
            };
            this.scriptedEventDriverFn = driverFn;
            this.setState(state);
        });
    }

    setState(newState) {
        if (newState != this.state) {
            this.animation.currentFrame = 0;
            this.animation.nextFrameTime = 0;
            this.animation.set = this.animations[newState];
            const { set } = this.animation;
            if (set?.sound?.interval === 0) {
                set.sound._played = false;
            }

            this.state = newState;
        }
    }

    stopScriptedState() {
        this.stopMove?.();
        this.scriptedEventTime = null;
        if (this.scriptedEventOnEndFn) {
            this.scriptedEventOnEndFn();
            return true;
        }
        return false;
    }

    isDuringScriptedState() {
        return !!this.scriptedEventTime;
    }

    stateManager() {
        const App = globalThis.App;

        if (this.scriptedEventTime) {
            if (this.scriptedEventTime < (App?.lastTime || Date.now())) {
                if (this.stopScriptedState()) return;
            } else {
                if (this.scriptedEventDriverFn) this.scriptedEventDriverFn(this);
                return;
            }
        }

        if (this.stats.is_sleeping) {
            if (
                (this.stats.current_sleep >= this.stats.max_sleep
                    || (this.hasMoodlet('rested') && Math.random() < this.stats.light_sleepiness * 0.01))
                && !App?.isSleepHour?.()
            ) {
                this.stats.is_sleeping = false;
                App?.toggleGameplayControls?.(true);
                return;
            }
            this.stopMove?.();
            this.setState('sleeping');
            App?.toggleGameplayControls?.(false, () => {
                this.stats.is_sleeping = false;
                App?.toggleGameplayControls?.(true);
                if (!this.hasMoodlet('rested')) {
                    App?.pet?.triggerScriptedState?.('uncomfortable', 3000);
                } else {
                    App?.pet?.playCheeringAnimation?.();
                }
            });
        } else if (this.isMoving) {
            this.setState('moving');
        } else {
            if (this.state.indexOf('idle') == -1) {
                if (this.hasMoodlet('hungry') || this.hasMoodlet('sleepy') || this.hasMoodlet('bored') || this.hasMoodlet('sick')) {
                    if (random(0, 1))
                        this.setState('idle_uncomfortable');
                    else
                        this.setState('idle_side_uncomfortable');
                } else {
                    this.setState('idle');
                }
            }
        }
    }

    handleAnimation() {
        const App = globalThis.App;
        const me = this;

        if (!this.animation.set) return;

        const { set } = this.animation;
        const frameRound = set.end - set.start;

        if (this.animation.nextFrameTime < (App?.lastTime || Date.now())) {
            if (this.animObjectsQueue.length) {
                this.animObjectsQueue.forEach(obj => {
                    if (obj._lives && obj._lives > 0) {
                        obj._lives--;
                        return;
                    }
                    App?.drawer?.removeObject?.(obj);
                });
            }

            this.animation.nextFrameTime = (App?.lastTime || Date.now()) + set.frameTime;
            this.animation.currentFrame = (this.animation.currentFrame + 1) % frameRound;
            this.spritesheet.cellNumber = set.start + this.animation.currentFrame;

            if (set.sound) {
                const filePath = `resources/sounds/${set.sound.file}`;

                if (set.sound.interval === 0) {
                    if (!set.sound._played) {
                        set.sound._played = true;
                        this.playSound(filePath);
                    }
                } else {
                    set.sound._counter = (set.sound._counter || 0) + 1;
                    if (set.sound._counter === set.sound.interval) {
                        set.sound._counter = 0;
                        this.playSound(filePath);
                    }
                }
            }

            if (set.objects) {
                set.objects.forEach(objectDef => {
                    if (!objectDef._counter) objectDef._counter = 0;
                    if (++objectDef._counter == objectDef.interval) {
                        objectDef._counter = 0;
                        let object = new Object2d(objectDef);
                        me.animObjectsQueue.push(object);
                    }
                });
            }
        }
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
            this.targetX = random(
                this.drawer?.getRelativePositionX(0) || 0,
                (this.drawer?.getRelativePositionX(100) || 100) - this.spritesheet.cellSize
            );
            this.nextRandomTargetSelect = 0;
        }
    }

    jump(strength = 0.28, silent, onEndFn, gravity = 0.001) {
        const App = globalThis.App;

        if (this.isJumping) return false;

        this.isJumping = true;
        const startY = this.y;
        let velocity = strength;
        if (!silent) this.playSound('resources/sounds/jump.ogg', true);

        this.triggerScriptedState('jumping', App?.INF || 999999999, 0, true,
            () => {
                this.y = startY;
                this.isJumping = false;
            }, () => {
                velocity -= gravity * (App?.deltaTime || 16);
                this.y -= velocity * (App?.deltaTime || 16);
                if (this.y >= startY) {
                    this.stopScriptedState();
                    onEndFn?.();
                }
            });
    }

    simulateAwayProgression(elapsedTime) {
        this.isMainPet = true;

        let iterations = Math.floor((elapsedTime / 1000));
        for (let i = 0; i < iterations; i++) {
            if (this.stats.is_egg) {
                this.handleEgg();
                continue;
            }
            this.statsManager();
        }
    }

    simulateOfflineProgression(elapsedTime) {
        const App = globalThis.App;
        this.isMainPet = true;

        const MAX_OFFLINE_PROGRESSION_SECS = App?.constants?.MAX_OFFLINE_PROGRESSION_SECS || 604800;

        const startTime = Date.now();
        let iterations = Math.floor(clamp(elapsedTime / 1000, 0, MAX_OFFLINE_PROGRESSION_SECS) * 2);

        for (let i = 0; i < iterations; i++) {
            elapsedTime -= 500;
            let date = new Date(startTime - elapsedTime);
            let hour = date.getHours();

            if (this.stats.is_egg) {
                this.handleEgg();
                continue;
            }
            this.statsManager(true, hour);
        }
    }

    ageUp() {
        const App = globalThis.App;
        this.petDefinition.ageUp?.();
        this.removeObject?.();
        App.pet = App?.createActivePet?.(this.petDefinition);
    }

    serializeStats() {
        return this.petDefinition.serializeStats?.();
    }

    loadStats(json) {
        this.petDefinition.loadStats?.(json);
    }

    playSound(sound, force) {
        const App = globalThis.App;
        if (!this.isMainPet || App?.haveAnyDisplays?.()) return;
        App?.playSound?.(sound, force);
    }

    showCurrentWant(withName) {
        const App = globalThis.App;
        if (this.stats.current_want?.type) {
            this.showThought?.(this.stats.current_want.type, this.stats.current_want.item);

            if (withName) {
                const display = App?.displayMessageBubble?.(this.petDefinition.getWantName?.());
                setTimeout(() => display?.close?.(), 3500);
            }
        }
    }

    showThought(type, item, disappearDelay = 5000) {
        const App = globalThis.App;

        const bubble = new Object2d({
            parent: this,
            img: 'resources/img/misc/thought_bubble_01.png',
            x: -999,
            y: -999,
            opacity: 0,
            z: (App?.constants?.ACTIVE_PET_Z || 5) + 0.1,
            shouldFadeout: false,
            float: 0,
            onDraw: (me) => {
                me.x = this.x;
                me.float += 0.004 * (App?.deltaTime || 16);
                if (me.float > (App?.PI2 || Math.PI * 2)) me.float = 0;
                me.y = this.y - (this.spritesheet.cellSize * 1.5) - (this.spritesheet.offsetY * 1.8 || 0) + Math.sin(me.float);
                const opacityTarget = me.shouldFadeout ? 0 : 1;
                me.opacity = lerp(me.opacity, opacityTarget, (App?.deltaTime || 16) * 0.01);
            }
        });

        this.activeBubble?.removeObject?.();
        this.activeBubble = bubble;

        setTimeout(() => {
            bubble.shouldFadeout = true;
            setTimeout(() => bubble.removeObject?.(), 1000);
        }, disappearDelay);
    }

    setLocalZBasedOnSelf(otherObject) {
        const currentBoundingBox = this.getBoundingBox?.() || { y: 0, height: 0 };
        const otherBoundingBox = otherObject.getBoundingBox?.() || { y: 0, height: 0 };

        const localZ = (otherBoundingBox.y + otherBoundingBox.height) - (currentBoundingBox.y + currentBoundingBox.height);

        otherObject.z = this.z;
        otherObject.localZ = localZ;
    }

    say(sentence, ms = 6000) {
        const App = globalThis.App;
        const message = App?.displayMessageBubble?.(sentence, this.petDefinition.getFullCSprite?.());
        setTimeout(() => message?.close?.(), ms);
    }

    // Static scripted event drivers
    static scriptedEventDrivers = {
        playing: function (start) {
            this.pet.setState('moving');

            if (this.playing_current_target_x === undefined) {
                this.playing_current_target_x = true;
                this.pet.targetX = 0;
            }

            if (this.pet.x == this.pet.targetX) {
                if (this.pet.targetX == 0) this.pet.targetX = 100 - this.pet.spritesheet.cellSize;
                else this.pet.targetX = 0;
            }
        },
        moveCheck: function () {
            if (this.pet.x === this.pet.targetX || this.pet.targetX === undefined) {
                this.pet.stopScriptedState();
            }
        },
        movingOut: function (start) {
            this.pet.setState('moving');

            if (this.moving_init_done === undefined) {
                this.moving_init_done = true;
                this.pet.x = 0;
                this.pet.targetX = -20;
            }
        },
        movingIn: function () {
            this.pet.setState('moving');

            if (this.moving_init_done === undefined) {
                this.moving_init_done = true;
                this.pet.x = '105%';
                this.pet.targetX = -20;
            }
        },
        playingWithItem: function () {
            const App = globalThis.App;
            const skipLimitedFpsItems = ['grimoire', 'skate', 'fidget spinner'];

            if (!skipLimitedFpsItems.includes(this.item?.name)) {
                if (this.lastMs && (App?.time || Date.now()) <= this.lastMs + 500) return;
                this.lastMs = App?.time || Date.now();
            }

            // Simplified version - specific item handlers would be added as needed
            const possibleStates = ['cheering', 'eating', 'shocked', 'sitting', 'blush'];
            if (Math.random() < 0.5) {
                this.pet.setState(randomFromArray(possibleStates));
                this.pet.inverted = random(0, 1) ? true : false;
            }
        }
    };
}

// Export for globalThis registration
export default Pet;

// Register as global for compatibility with legacy code
globalThis.Pet = Pet;
