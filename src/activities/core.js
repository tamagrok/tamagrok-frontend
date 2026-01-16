/**
 * TamaGROK - Core Activities
 * Essential pet activities: bathe, poop, wedding, birthday, pet, dressed
 * 
 * Dependencies: App (global), Pet, PetDefinition, Object2d, Missions
 */

import { random } from '../utils/random.js';

/**
 * Bathe the pet in bathroom
 */
export function bathe() {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const Missions = globalThis.Missions;

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.bathroom);

    if (App?.pet?.stats?.is_misbehaving) {
        App?.toggleGameplayControls?.(false);
        App?.pet?.playRefuseAnimation?.(() => {
            App?.setScene?.(App?.scene?.home);
            App?.toggleGameplayControls?.(true);
        });
        return;
    }

    Missions?.done?.(Missions?.TYPES?.use_bath);
    let foams = [];

    App?.toggleGameplayControls?.(false, () => {
        App.pet.inverted = !App.pet.inverted;
        const flipTime = random(200, 300);
        const foamSpeed = random(5, 13) * 0.001;
        const foamStr = random(1, 4) * 0.1;

        const foam = new Object2d({
            img: 'resources/img/misc/foam_single.png',
            x: 50 + random(-15, 15) + Math.random(),
            y: 42 + random(-2, 2) + Math.random(),
            z: 20,
            onDraw: (me) => {
                Object2d.animations.flip(me, flipTime);
                Object2d.animations.bob(me, foamSpeed, foamStr);
                Object2d.animations.pulseScale(me, foamSpeed, 0.01);
            }
        });
        foams.push(foam);

        if (foams.length >= 10) {
            foams.forEach(f => f.removeObject());
            App?.toggleGameplayControls?.(false);
            App?.pet?.stopScriptedState?.();
        }

        App.pet.stats.current_cleanliness += 25;
        App.pet.stats.current_discipline += random(1, 3);
        App?.playSound?.('resources/sounds/ui_click_03.ogg', true);
    });

    const bathClippedObject = new Object2d({
        img: App?.scene?.bathroom?.image,
        x: 0, y: 0, z: 19,
        clip: [
            [38, 51],
            [38, 68],
            [81, 68],
            [81, 51],
        ]
    });

    App?.pet?.stopMove?.();
    App.pet.x = '64%';
    App.pet.y = '64%';

    App?.pet?.triggerScriptedState?.('idle', App?.INF, 0, true, () => {
        App.pet.x = '50%';
        App.pet.y = '100%';
        bathClippedObject.removeObject();
        App?.pet?.playCheeringAnimation?.(() => {
            App?.setScene?.(App?.scene?.home);
            App?.toggleGameplayControls?.(true);
        });
    });
}

/**
 * Pet uses toilet
 */
export function poop(force) {
    const App = globalThis.App;
    const Missions = globalThis.Missions;
    const PetDefinition = globalThis.PetDefinition;

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.bathroom);
    App?.toggleGameplayControls?.(false);

    if (!force && App?.pet?.stats?.current_bladder > App?.pet?.stats?.max_bladder / 2) {
        App?.pet?.playRefuseAnimation?.(() => {
            App?.setScene?.(App?.scene?.home);
            App?.toggleGameplayControls?.(true);
        });
        return;
    }

    Missions?.done?.(Missions?.TYPES?.use_toilet);

    App.pet.needsToiletOverlay.hidden = false;
    App.pet.stats.current_bladder = App.pet.stats.max_bladder;
    App.pet.stats.current_logic += 2;
    App.pet.stats.current_discipline += random(2, 10);

    if (App?.petDefinition?.lifeStage <= PetDefinition?.LIFE_STAGE?.child && !force) {
        if (++App.pet.stats.used_toilet > random(2, 5)) {
            App.pet.stats.is_potty_trained = true;
        }
    }

    App?.pet?.stopMove?.();
    App.pet.x = '21%';
    App.pet.y = '85%';
    App.pet.inverted = true;

    App?.pet?.triggerScriptedState?.('sitting', 5000, 0, true, () => {
        App.pet.x = '50%';
        App.pet.y = '100%';
        App?.pet?.playCheeringAnimation?.(() => {
            App?.setScene?.(App?.scene?.home);
            App?.toggleGameplayControls?.(true);
        });
    });
}

/**
 * Pet wedding ceremony
 */
export function wedding(otherPetDef) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const Pet = globalThis.Pet;

    if (!otherPetDef) otherPetDef = App?.getRandomPetDef?.();

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.wedding);
    App?.toggleGameplayControls?.(false);
    App?.petDefinition?.maxStats?.();

    const otherPet = new Pet(otherPetDef);

    try {
        App?.sendAnalytics?.('wedding', JSON.stringify({
            a: App?.petDefinition?.sprite,
            b: otherPetDef.sprite
        }));
    } catch (e) { }

    const heartParticleSpawner = setInterval(async () => {
        const { task_floatingHearts } = await import('./utils.js');
        task_floatingHearts();
    }, 500);

    const heartSpawner = setInterval(() => {
        new Object2d({
            img: 'resources/img/misc/wedding_heart_01.png',
            x: 0, y: 0, scale: 0, opacity: 0.95,
            composite: 'color-burn',
            onDraw: (me) => {
                const dt = App?.deltaTime || 16;
                me.scale += 0.00115 * dt;
                me.opacity -= 0.0005 * dt;
                if (me.opacity <= 0) me.removeObject();
            }
        });
    }, 1000);

    App?.pet?.stopMove?.();
    otherPet.stopMove();

    otherPet.x = '33%';
    App.pet.x = '67%';

    App.pet.y = 0;
    otherPet.y = 0;

    App.pet.targetY = 56;
    otherPet.targetY = 56;

    otherPet.inverted = true;
    App.pet.inverted = false;

    otherPet.triggerScriptedState('blush', App?.INF, 0, true);
    App?.pet?.triggerScriptedState?.('blush', App?.INF, 0, true);

    setTimeout(() => App?.playSound?.('resources/sounds/wedding_song_01.ogg', true));

    setTimeout(() => {
        otherPet.triggerScriptedState('idle_side', App?.INF, 0, true);
        App?.pet?.triggerScriptedState?.('idle_side', App?.INF, 0, true);
    }, 8000);

    setTimeout(() => {
        otherPet.triggerScriptedState('kissing', App?.INF, 0, true);
        App?.pet?.triggerScriptedState?.('kissing', App?.INF, 0, true);
    }, 12380);

    setTimeout(async () => {
        const { task_foam } = await import('./utils.js');
        task_foam(() => {
            App?.pet?.removeObject?.();
            otherPet.removeObject();

            const parentA = App.petDefinition;
            const parentB = otherPetDef;

            App.petDefinition = App?.getPetDefFromParents?.(parentA, parentB);
            App?.pet?.stopMove?.();
            App?.setScene?.(App?.scene?.home);
            App.pet = App?.createActivePet?.(App.petDefinition);

            clearInterval(heartParticleSpawner);
            clearInterval(heartSpawner);
        }, () => {
            App?.toggleGameplayControls?.(true);
            App?.handlers?.show_set_pet_name_dialog?.();
        });
    }, 18000);
}

/**
 * Birthday celebration
 */
export async function birthday() {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const Pet = globalThis.Pet;
    const { task_foam } = await import('./utils.js');

    App?.setScene?.(App?.scene?.home);
    App?.toggleGameplayControls?.(false);
    App.pet.stats.has_poop_out = false;
    App.pet.stats.current_bladder = 100;

    let otherPetDefs = [...(App?.petDefinition?.friends || [])]
        .map(value => ({ value, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ value }) => value);

    for (let i = 0; i < 3; i++) {
        otherPetDefs.push(App?.getRandomPetDef?.(App?.petDefinition?.lifeStage));
    }

    const otherPets = otherPetDefs.slice(0, 3).map(def => new Pet(def));

    const table = new Object2d({
        img: 'resources/img/misc/table_01.png',
        x: 28, y: 68,
        z: App?.constants?.ACTIVE_PET_Z - 0.1
    });

    const cake = new Object2d({
        img: 'resources/img/misc/cake_01.png',
        x: 39, y: 58,
        z: App?.constants?.ACTIVE_PET_Z - 0.1
    });

    otherPets.forEach((pet, i) => {
        pet.stopMove();
        pet.targetX = 20;
        pet.x = -10 * i;
        switch (i) {
            case 0:
                pet.targetX = 50;
                pet.targetY = 65;
                break;
            case 1:
                pet.targetX = 12;
                pet.targetY = 65;
                break;
            case 2:
                pet.targetX = 5;
                pet.targetY = 85;
                pet.z = App?.constants?.ACTIVE_PET_Z - 0.05;
                break;
        }
        pet.triggerScriptedState('moving', App?.INF, 0, true, null, (pet) => {
            if (!pet.isMoving) {
                pet.setState('cheering');
            }
        });
    });

    App.pet.x = '80%';
    App?.pet?.stopMove?.();
    App.pet.inverted = false;

    App?.pet?.triggerScriptedState?.('idle_side', 3000, 0, true, () => {
        App?.playSound?.('resources/sounds/birthday_song_01.ogg', true);
        App?.pet?.triggerScriptedState?.('cheering', 13000, 0, true, () => {
            App?.pet?.triggerScriptedState?.('cheering', 10000, 0, true);
            task_foam(() => {
                otherPets.forEach(pet => pet.removeObject());
                table.removeObject();
                cake.removeObject();

                App?.pet?.ageUp?.();
                App.pet.x = '50%';
                App.pet.y = 60;
                App?.pet?.stopMove?.();

                App?.pet?.triggerScriptedState?.('blush', 3000, 0, true, () => {
                    App?.setScene?.(App?.scene?.home);
                    App?.toggleGameplayControls?.(true);
                    App?.pet?.playCheeringAnimation?.();
                });

                App?.sendAnalytics?.('age_up', App?.petDefinition?.lifeStage);
            });
        });
    });
}

/**
 * Pet/pat the pet (zoomed view petting)
 */
export async function pet() {
    const App = globalThis.App;
    const { task_floatingHearts } = await import('./utils.js');
    const Missions = globalThis.Missions;

    App?.sendAnalytics?.('petting');
    let idleTimer = null, closeTimer = null;
    const y = App?.pet?.y;

    App?.pet?.stopMove?.();
    App.pet.x = '50%';
    App.pet.targetY = 132;
    App.pet.shadowOffset = 999;
    App?.toggleGameplayControls?.(false);

    await App?.pet?.triggerScriptedState?.('cheering', 1000, null, true);
    App.pet.scale = 2;
    App.pet.targetY = 50;
    await App?.pet?.triggerScriptedState?.('cheering', 1000, null, true);
    App.pet.scale = 3;
    App.pet.targetY = 60;
    App.pet.stats.current_discipline += random(1, 2);

    App?.toggleGameplayControls?.(false, () => {
        Missions?.done?.(Missions?.TYPES?.pat);
        App?.pet?.setState?.('blush');
        App.pet.stats.current_fun += random(1, 4) * 0.1;

        if (idleTimer) clearTimeout(idleTimer);
        if (closeTimer) clearTimeout(closeTimer);

        App?.playSound?.('resources/sounds/cute.ogg', true);
        task_floatingHearts();

        idleTimer = setTimeout(() => {
            App?.pet?.setState?.('idle');
            closeTimer = setTimeout(() => App?.pet?.stopScriptedState?.(), 5000);
            idleTimer = null;
        }, 250);
    });

    await App?.pet?.triggerScriptedState?.('idle', App?.INF, null, true, () => {
        App?.reloadScene?.();
        App?.toggleGameplayControls?.(true);
        App.pet.shadowOffset = 0;
        App.pet.scale = 1;
        App?.pet?.playCheeringAnimation?.();
        App.pet.stats.current_expression += 1;
        App.pet.stats.current_endurance += 1;
        App.pet.stats.current_logic += 1;
    });
}

/**
 * Get dressed activity with curtain animation
 */
export async function getDressed(middleFn, onEndFn, cheer) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;

    App?.closeAllDisplays?.();
    App?.toggleGameplayControls?.(false);

    let curtainTargetElevation = 16;

    const curtainObject = new Object2d({
        img: 'resources/img/misc/dresser_curtain_01.png',
        x: 0, y: -100, z: 9,
        onDraw: (curtain) => {
            curtain.targetY = curtainTargetElevation;
            curtain.moveToTarget(0.03);
            Object2d.animations.bob(curtain, 0.01, 1);
        }
    });

    App?.pet?.stopMove?.();
    App.pet.x = '50%';
    await App?.pet?.triggerScriptedState?.('idle', 4000, 0, true);
    middleFn?.();
    curtainTargetElevation = -100;
    await App?.pet?.triggerScriptedState?.('idle', 2000, 0, true);
    curtainObject.removeObject();

    App?.pet?.playCheeringAnimationIfTrue?.(cheer, () => {
        App.pet.stats.current_expression += 2;
        App?.toggleGameplayControls?.(true);
        onEndFn?.();
    });
}

/**
 * Play egg UFO animation when pet hatches
 * Shows a UFO bringing down the egg
 */
export function playEggUfoAnimation(callback) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const lerp = globalThis.lerp || ((a, b, t) => a + (b - a) * t);

    if (!App?.pet?.eggObject) return;

    App?.toggleGameplayControls?.(false);

    let egg = App.pet.eggObject;
    egg.y = -40;

    let stage = 0;

    const ufoObject = new Object2d({
        image: App?.preloadedResources?.['resources/img/misc/ufo_01.png'],
        y: -120,
        x: 0,
    });

    const drawEvent = () => {
        egg.y = lerp(egg.y, 72, 0.0008 * (App?.deltaTime || 16));

        if (stage == 0) {
            ufoObject.y = lerp(ufoObject.y, 0, 0.007 * (App?.deltaTime || 16));
            if (egg.y >= 65) stage = 1;
        } else {
            ufoObject.y = lerp(ufoObject.y, -120, 0.001 * (App?.deltaTime || 16));
            if (ufoObject.y <= -110) stage = 2;
        }

        if (stage == 2) {
            App?.toggleGameplayControls?.(true);
            if (callback) callback();
            ufoObject.removeObject?.();
            App?.unregisterOnDrawEvent?.(drawEvent);
        }
    };

    App?.registerOnDrawEvent?.(drawEvent);
}

/**
 * Revive the pet after death
 * Plays revival animation with exorcist NPC
 */
export async function revive() {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const PetDefinition = globalThis.PetDefinition;
    const Object2d = globalThis.Object2d;
    const lerp = globalThis.lerp || ((a, b, t) => a + (b - a) * t);

    App?.toggleGameplayControls?.(false);

    // Revive stats
    App.pet.stats.current_health = 50;
    App.pet.stats.current_death_tick = 100;
    App.pet.stats.is_revived_once = true;
    App.pet.stats.is_dead = false;

    App?.setScene?.(App?.scene?.reviverDen);
    App?.pet?.stopMove?.();
    App.pet.x = '50%';
    App.pet.y = -999;
    App.pet.opacity = 0.5;
    App.pet.staticShadow = true;

    setTimeout(() => {
        App?.playSound?.('resources/sounds/revival_01.ogg', true);
    });

    const reviverNpc = new Pet(
        new PetDefinition({
            sprite: 'resources/img/character/chara_193b.png',
            name: 'The Exorcist',
            accessories: ['reviver hood'],
        }),
        {
            x: '20%',
            z: (App?.constants?.ACTIVE_PET_Z || 5) - 1,
        }
    );
    reviverNpc.triggerScriptedState?.('mild_uncomfortable', App?.INF || 999999999, false, true);

    const doppelGanger = new Object2d({
        img: App?.petDefinition?.sprite,
        spritesheet: {
            ...(App?.petDefinition?.spritesheet || {}),
            cellNumber: App?.petDefinition?.animations?.sleeping?.start || 16,
        },
        additionalY: App?.petDefinition?.spritesheet?.offsetY || 0,
        noPreload: true,
        y: '65%',
        onDraw: (me) => {
            if (me.y + me.spritesheet.cellSize / 2 < App.pet.y) {
                me.removeObject?.();
                App.pet.opacity = 1;
                App?.pet?.stopScriptedState?.();
                App?.pet?.setState?.('shocked');
            }
        }
    });

    await App?.pet?.triggerScriptedState?.('idle', 3100, false, true);

    App.pet.y = 0;
    reviverNpc.setState?.('shocked');

    const reviveBackgroundObject = new Object2d({
        img: 'resources/img/misc/light_rays_02.png',
        x: '50%', y: '50%', z: (App?.constants?.ACTIVE_PET_Z || 5) - 0.01,
        opacity: 1,
        composite: 'difference',
        onDraw: (me) => {
            me.rotation += 0.01 * (App?.deltaTime || 16);
            me.x = '50%'; me.y = '50%';
            me.opacity -= 0.0004 * (App?.deltaTime || 16);
            if (me.opacity < 0) me.removeObject?.();
        }
    });

    await App?.pet?.triggerScriptedState?.('angry', 3500, false, true, false,
        () => {
            App.pet.y = lerp(App.pet.y, 90, 0.00065 * (App?.deltaTime || 16));
        }
    );

    reviverNpc.setState?.('cheering');

    App.pet.opacity = 1;
    App?.pet?.playUncomfortableAnimation?.(() => {
        reviverNpc.removeObject?.();
        App?.setScene?.(App?.scene?.home);
        App?.toggleGameplayControls?.(true);
        App?.displayConfirm?.(`<b>${App?.petDefinition?.name}</b> has been revived!<br><br>Please take better care of them from now on since you won't be able to revive them again!`, [
            {
                name: 'ok',
                onclick: () => { }
            }
        ]);
    });
}

/**
 * Use an item/toy to increase fun
 * Shows visual animation with item sprite
 */
export async function useItem(item) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const Pet = globalThis.Pet;
    const Missions = globalThis.Missions;
    const randomFromArray = globalThis.randomFromArray || ((arr) => arr[Math.floor(Math.random() * arr.length)]);

    App?.closeAllDisplays?.();

    if (App?.pet?.stats?.is_misbehaving) {
        App.pet.x = '50%';
        App?.pet?.playAngryAnimation?.();
        return;
    }

    // Create item visual object
    const itemObject = new Object2d({
        img: App?.constants?.ITEM_SPRITESHEET || 'resources/img/items.png',
        spritesheet: {
            ...(App?.constants?.ITEM_SPRITESHEET_DIMENSIONS || { cellSize: 16, rows: 4, columns: 4 }),
            cellNumber: item.sprite,
        },
        x: '55%', y: '47%', z: App?.constants?.ACTIVE_ITEM_Z || 10
    });

    Missions?.done?.(Missions?.TYPES?.play_item);

    App?.toggleGameplayControls?.(false);

    const interruptFn = () => {
        App?.pet?.stopScriptedState?.();
    };
    App?.toggleGameplayControls?.(false, (item.interruptable ? interruptFn : false));

    App?.petDefinition?.checkWant?.(App?.pet?.stats?.current_want?.item == item.name, App?.constants?.WANT_TYPES?.item);

    if (item.handler) {
        return item.handler(App.pet, item, itemObject);
    }

    App?.pet?.stopMove?.();
    App.pet.x = randomFromArray(['50%', '25%', '75%']);
    App.pet.y = '92%';
    App.pet.inverted = true;
    App.pet.staticShadow = true;

    App?.pet?.triggerScriptedState?.('cheering', item.interaction_time || 10000, false, true, () => {
        App?.drawer?.removeObject?.(itemObject);
        itemObject?.removeObject?.();

        // Apply stats
        App.pet.stats.current_fun += item.fun_replenish || 0;
        App.pet.stats.current_sleep += item.sleep_replenish || 0;
        App.pet.stats.current_expression += item.expression_increase || 0;
        App.pet.stats.current_logic += item.logic_increase || 0;
        App.pet.stats.current_endurance += item.endurance_increase || 0;

        App?.pet?.playCheeringAnimation?.();

        App?.reloadScene?.(); // to reset pet pos

        App?.toggleGameplayControls?.(true);

        item.onEnd?.();
    }, Pet?.scriptedEventDrivers?.playingWithItem?.bind?.({ pet: App.pet, item: item, itemObject }));
}

/**
 * Use food from inventory to feed pet
 * Shows visual eating animation in kitchen
 */
export function useFood(food) {
    const App = globalThis.App;
    const Missions = globalThis.Missions;

    App?.closeAllDisplays?.();

    // Check if pet has this food
    const foodName = food.name;
    const owned = App?.pet?.inventory?.food?.[foodName] || 0;
    
    if (owned <= 0) {
        App?.displayPopup?.(`You don't have any ${foodName}!`, 2000);
        return;
    }

    // Decrement inventory
    App.pet.inventory.food[foodName] -= 1;

    // Call Pet.feed() for visual animation
    // feed(foodSpriteCellNumber, value, type, forced, onEndFn)
    const result = App.pet.feed(
        food.sprite,
        food.hunger_replenish || 0,
        food.type || 'food',
        false, // not forced - can refuse if full
        () => {
            // Apply additional effects after eating
            if (food.fun_replenish) {
                App.pet.stats.current_fun += food.fun_replenish;
            }
            if (food.health_replenish) {
                App.pet.stats.current_health += food.health_replenish;
            }
            if (food.sleep_replenish) {
                App.pet.stats.current_sleep += food.sleep_replenish;
            }
        }
    );

    // If pet refused, give food back
    if (!result) {
        App.pet.inventory.food[foodName] += 1;
    }

    Missions?.done?.(Missions?.TYPES?.food);
    App?.sendAnalytics?.('use_food', foodName);
}

/**
 * Go to cooking minigame
 * Wrapper for cookingGame
 */
export async function goToCook() {
    const App = globalThis.App;
    
    // Get available recipes from cookable foods
    const cookableRecipes = Object.entries(App?.definitions?.food || {})
        .filter(([name, def]) => def.cookableOnly || def.isCookable)
        .map(([name, def]) => ({ name, ...def }));

    if (cookableRecipes.length === 0) {
        App?.displayPopup?.('No recipes available to cook!', 2000);
        return;
    }

    // Show recipe selection slider
    const recipeItems = cookableRecipes.map(recipe => ({
        name: `${App?.getFoodCSprite?.(recipe.sprite) || ''} ${recipe.name.toUpperCase()}`,
        current: recipe,
        onclick: () => {
            // Import and start cooking game
            import('./minigames.js').then(module => {
                // Check if cookingGame exists, otherwise use a fallback
                if (module.cookingGame) {
                    module.cookingGame({ resultFoodName: recipe.name });
                } else {
                    // Simple cooking fallback - just give the food
                    App?.closeAllDisplays?.();
                    App?.toggleGameplayControls?.(false);
                    App?.pet?.stopMove?.();
                    App.pet.x = '50%';
                    
                    App?.pet?.triggerScriptedState?.('idle', 3000, 0, true, () => {
                        App?.addNumToObject?.(App?.pet?.inventory?.food, recipe.name, 1);
                        App?.displayPopup?.(`Cooked ${recipe.name}!`, 2000);
                        App?.pet?.playCheeringAnimation?.(() => {
                            App?.toggleGameplayControls?.(true);
                        });
                    });
                }
            });
        }
    }));

    App?.displaySlider?.(recipeItems, false, {
        accept: 'Cook'
    });
}

/**
 * Redecorate room with NPC helper
 */
export async function redecorRoom(callbackFn) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const PetDefinition = globalThis.PetDefinition;
    const { task_foam } = await import('./utils.js');

    App?.toggleGameplayControls?.(false);
    App.pet.stats.current_expression += 1;

    const otherPetDef = new PetDefinition({
        sprite: 'resources/img/character/chara_290b.png',
    });
    const otherPet = new Pet(otherPetDef);

    otherPet.stopMove();
    otherPet.x = '100%';
    App?.pet?.stopMove?.();
    App.pet.x = 10;

    function task_otherPetMoveIn() {
        otherPet.triggerScriptedState('moving', App?.INF || 999999999, null, true);
        otherPet.targetX = 80 - (otherPet.spritesheet?.cellSize || 16);
        App?.pet?.triggerScriptedState?.('idle', 3000, null, true, () => {
            otherPet.stopScriptedState?.();
            task_redecor();
        });
    }

    function task_redecor() {
        otherPet.x = 80 - (otherPet.spritesheet?.cellSize || 16);
        otherPet.stopMove?.();
        App?.pet?.stopMove?.();

        task_foam(
            () => {
                App?.setScene?.(App?.currentScene, true);
                App.pet.x = 10;
            },
            () => {
                App?.pet?.stopScriptedState?.();
            }
        );

        otherPet.triggerScriptedState('idle', App?.INF || 999999999);
        App?.pet?.triggerScriptedState?.('idle', App?.INF || 999999999, null, true, () => {
            otherPet.stopScriptedState?.();
            task_otherPetMoveOut();
        });
    }

    function task_otherPetMoveOut() {
        otherPet.triggerScriptedState('moving', App?.INF || 999999999);
        otherPet.targetX = 120;
        App.pet.inverted = true;
        App?.pet?.triggerScriptedState?.('idle_side', 3000, null, true, () => {
            otherPet.stopScriptedState?.();
            App.pet.x = '50%';
            App.pet.stats.current_fun += 55;
            App?.pet?.statsManager?.();
            App?.pet?.playCheeringAnimationIfTrue?.(App?.pet?.hasMoodlet?.('amused'), () => App?.setScene?.(App?.scene?.home));
            App?.drawer?.removeObject?.(otherPet);
            otherPet.removeObject?.();
            App?.toggleGameplayControls?.(true);
            callbackFn?.();
        });
    }

    task_otherPetMoveIn();
}

/**
 * Go to activities area with buildings
 * Handles side-scrolling activity selection
 */
export async function goToActivities({
    activities,
    floorImage = 'resources/img/background/outside/activities_base_01.png',
    scene,
    id,
} = {}) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const lerp = globalThis.lerp || ((a, b, t) => a + (b - a) * t);

    if (!activities || activities.length === 0) {
        App?.displayPopup?.('No activities available!', 2000);
        return;
    }

    const tempId = App?.handlers?.getOutsideActivityId?.(id) || 'activities';
    const useScene = scene || App?.scene?.emptyOutside || App?.scene?.park;

    App?.setScene?.({
        ...useScene,
        petY: '94%',
    });

    let scenePositionX = -(App?.drawer?.bounds?.width || 96);
    const fastMoveBound = (App?.drawer?.bounds?.width || 96) * 1.5;

    // Get stored position or default to 1
    let currentIndex = App?.temp?.[tempId] || 1;

    // Create floor object
    const floorObject = new Object2d({
        img: floorImage,
        x: 0, y: 0, z: -1,
    });

    // Create building objects
    const buildingObjects = activities.map((activity, i) => {
        const obj = new Object2d({
            img: activity.image,
            x: (i + 1) * 96,
            y: 40,
            z: 1,
        });
        obj._activityIndex = i;
        obj._activity = activity;
        return obj;
    });

    // Movement handler
    const targetX = () => -((currentIndex) * 96) + 48;

    App?.toggleGameplayControls?.(false, (direction) => {
        if (direction === 'left' || direction === true) {
            currentIndex = Math.max(0, currentIndex - 1);
        } else if (direction === 'right') {
            currentIndex = Math.min(activities.length - 1, currentIndex + 1);
        } else {
            // Enter building
            const activity = activities[currentIndex];
            if (activity) {
                // Cleanup
                floorObject.removeObject?.();
                buildingObjects.forEach(b => b.removeObject?.());
                App?.unregisterOnDrawEvent?.(drawEvent);

                if (activity.isHome) {
                    App?.setScene?.(App?.scene?.home);
                    App?.toggleGameplayControls?.(true);
                }

                activity.onEnter?.();
            }
        }
    });

    // Store current position
    App.temp[tempId] = currentIndex;

    // Animation loop
    const drawEvent = () => {
        const target = targetX();
        const speed = Math.abs(scenePositionX - target) > fastMoveBound ? 0.02 : 0.005;
        scenePositionX = lerp(scenePositionX, target, speed * (App?.deltaTime || 16));

        floorObject.x = scenePositionX % 96;
        buildingObjects.forEach((obj, i) => {
            obj.x = scenePositionX + ((i + 1) * 96);
        });
    };

    App?.registerOnDrawEvent?.(drawEvent);

    // Pet positioning
    App?.pet?.stopMove?.();
    App.pet.x = '50%';
    App.pet.y = useScene.petY || '94%';
}

export default {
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
};
