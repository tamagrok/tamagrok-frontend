/**
 * TamaGROK - Location Activities
 * Activities for visiting locations: restaurant, mall, park, clinic, garden
 * 
 * Dependencies: App (global), Pet, PetDefinition, Object2d, Missions
 */

import { random } from '../utils/random.js';
import { randomFromArray } from '../utils/array.js';

/**
 * Go to restaurant and order food
 */
export function goToRestaurant(onFail) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const PetDefinition = globalThis.PetDefinition;
    const Missions = globalThis.Missions;
    const NPC_CHARACTERS = globalThis.NPC_CHARACTERS || [];

    App?.toggleGameplayControls?.(false);
    App?.setScene?.(App?.scene?.restaurant);
    Missions?.done?.(Missions?.TYPES?.visit_restaurant);

    App?.pet?.stopMove?.();
    App.pet.x = '70%';

    const waiterDef = new PetDefinition({
        sprite: NPC_CHARACTERS[2] || 'resources/img/character/chara_175b.png',
        name: 'Waiter'
    });

    const waiter = new Pet(waiterDef, {
        x: '30%',
        y: App?.scene?.restaurant?.petY || '100%',
    });
    waiter.stopMove();
    waiter.triggerScriptedState('idle', App?.INF, null, true);

    const onEnd = () => {
        waiter.removeObject();
        App?.setScene?.(App?.scene?.home);
        App?.toggleGameplayControls?.(true);
        App?.pet?.playCheeringAnimation?.();
    };

    const menuItems = Object.keys(App?.definitions?.food || {})
        .filter(name => App?.definitions?.food?.[name]?.price > 0)
        .slice(0, 8)
        .map(name => {
            const food = App?.definitions?.food?.[name];
            const price = App?.isSalesDay?.() ? Math.floor(food.price * 0.7) : food.price;
            return {
                name: `${App?.getFoodCSprite?.(food.sprite)} ${name}`,
                price: price,
                onclick: () => {
                    if (App?.pay?.(price)) {
                        App?.pet?.eat?.(name);
                        App?.displayPopup?.(`Ordered ${name}!`, 2000);
                        setTimeout(onEnd, 2000);
                    }
                }
            };
        });

    App?.displaySlider?.(menuItems, false, {
        accept: 'Order',
        onCancel: onEnd
    }, `$${App?.pet?.stats?.gold || 0}${App?.isSalesDay?.() ? ' <span class="sales-notice">DISCOUNT DAY!</span>' : ''}`);
}

/**
 * Go to the park (with optional friend)
 */
export async function goToPark(otherPetDef, onEndFn) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const Missions = globalThis.Missions;

    // Santa encounter check (Christmas)
    if (!otherPetDef && !App?.temp?.encounteredSanta && (
        (App?.isDuringChristmas?.() && random(0, 100) <= 20) ||
        App?.isChristmasDay?.()
    )) {
        App.temp.encounteredSanta = true;
        const { encounterSanta } = await import('./special.js');
        return encounterSanta(onEndFn);
    }

    if (!otherPetDef) {
        if (random(1, 100) <= 60) {
            otherPetDef = App?.getRandomPetDef?.(App?.petDefinition?.lifeStage);
            Missions?.done?.(Missions?.TYPES?.find_park_friend);
        }
    } else {
        const wantedFriendDef = App?.petDefinition?.friends?.[App?.pet?.stats?.current_want?.item];
        App?.petDefinition?.checkWant?.(otherPetDef == wantedFriendDef, App?.constants?.WANT_TYPES?.playdate);
    }

    App?.setScene?.(App?.scene?.park);
    App?.toggleGameplayControls?.(false, () => App?.pet?.stopScriptedState?.());
    App.pet.speedOverride = 0.025;
    App.pet.x = '50%';
    App.pet.y = '92%';

    let otherPet;
    if (otherPetDef) {
        otherPet = new Pet(otherPetDef, {
            x: '75%', y: '90%', speedOverride: random(15, 35) * 0.001,
        });
        otherPet.triggerScriptedState('playing', 10000, null, true, false, Pet?.scriptedEventDrivers?.playing?.bind({ pet: otherPet }));
        otherPet.nextRandomTargetSelect = 0;
        App?.petDefinition?.addFriend?.(otherPetDef, 1);
        otherPetDef.increaseFriendship?.();
    }

    const onEnd = () => {
        App?.toggleGameplayControls?.(false);
        App.pet.x = '50%';
        App.pet.stats.current_fun += 15;
        App.pet.stats.current_endurance += 0.5;
        App?.pet?.statsManager?.();
        App?.pet?.playCheeringAnimationIfTrue?.(App?.pet?.hasMoodlet?.('amused'), () => {
            App?.setScene?.(App?.scene?.home);
            App?.toggleGameplayControls?.(true);
            onEndFn?.();
        });
        if (otherPet) App?.drawer?.removeObject?.(otherPet);
        App.pet.speedOverride = false;
    };

    App?.pet?.triggerScriptedState?.('playing', 10000, null, true, onEnd, Pet?.scriptedEventDrivers?.playing?.bind({ pet: App.pet }));
}

/**
 * Go to clinic for health check
 */
export function goToClinic(onEndFn) {
    const App = globalThis.App;
    const Missions = globalThis.Missions;

    App?.toggleGameplayControls?.(false);
    Missions?.done?.(Missions?.TYPES?.visit_doctor);

    function task_visit_doctor() {
        App?.setScene?.(App?.scene?.hospitalInterior);
        App?.pet?.stopMove?.();
        App.pet.x = -30;
        App.pet.targetX = 50;
        App?.pet?.triggerScriptedState?.('moving', 4000, null, true, () => {
            App?.displayPopup?.('<b>Dr. Banzo:</b><br>let\'s see...', 3500);
            App.pet.x = '20%';
            App.pet.inverted = true;
            App?.pet?.triggerScriptedState?.('idle_side', 4100, null, true, () => {
                const health = App?.pet?.stats?.current_health || 0;
                const maxHealth = App?.pet?.stats?.max_health || 100;

                let state = 'very healthy';
                if (health <= maxHealth * 0.20) state = 'very sick';
                else if (health <= maxHealth * 0.45) state = 'sick';
                else if (health <= maxHealth * 0.75) state = 'healthy';

                const onEnd = () => {
                    App?.setScene?.(App?.scene?.home);
                    App?.toggleGameplayControls?.(true);
                    onEndFn?.();
                    App.pet.stats.current_endurance += 1;
                };

                if (state === 'very sick' || state === 'sick') {
                    App?.pet?.triggerScriptedState?.('shocked', 2000, false, true, () => {
                        App?.displayPopup?.(`${App?.pet?.petDefinition?.name} is ${state}`, 5000, () => App.pet.x = '50%');
                        onEnd();
                    });
                } else {
                    App?.pet?.triggerScriptedState?.('cheering_with_icon', 2000, false, true, () => {
                        App?.displayPopup?.(`${App?.pet?.petDefinition?.name} is ${state}`, 5000, () => App.pet.x = '50%');
                        onEnd();
                    });
                }
            });
        });
    }

    task_visit_doctor();
}

/**
 * Go to mall walkway
 */
export function goToWalkwayMall() {
    const App = globalThis.App;
    const Missions = globalThis.Missions;
    const Pet = globalThis.Pet;

    App?.toggleGameplayControls?.(false, () => {
        App?.pet?.stopScriptedState?.();
    });
    App?.setScene?.(App?.scene?.walkway);
    Missions?.done?.(Missions?.TYPES?.visit_mall);

    App.pet.x = '100%';
    App.pet.y = '74%';
    App.pet.targetX = -20;

    App?.pet?.triggerScriptedState?.('moving', 3000, null, true, () => {
        App?.setScene?.(App?.scene?.home);
        App?.handlers?.open_mall_activity_list?.();
        App?.toggleGameplayControls?.(true);
    });
}

/**
 * Go to arcade
 */
export function goToArcade() {
    const App = globalThis.App;
    const Pet = globalThis.Pet;

    App?.toggleGameplayControls?.(false, () => {
        App?.pet?.stopScriptedState?.();
    });
    App?.setScene?.(App?.scene?.arcade);

    const randomNpcs = new Array(2).fill(undefined).map((_, i) => {
        const petDef = App?.getRandomPetDef?.(1);
        const npcPet = new Pet(petDef);

        if (i == 1) npcPet.x = 15;
        else npcPet.x = 0;

        npcPet.stopMove();
        npcPet.triggerScriptedState('cheering', App?.INF, null, true);

        return npcPet;
    });

    App?.pet?.triggerScriptedState?.('moving', 2500, null, true, () => {
        App?.setScene?.(App?.scene?.home);
        App?.handlers?.open_game_list?.();
        App?.toggleGameplayControls?.(true);
        randomNpcs.forEach(npc => npc.removeObject());
    }, Pet?.scriptedEventDrivers?.movingIn?.bind({ pet: App.pet }));
}

/**
 * Go to market
 */
export function goToMarket() {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const Missions = globalThis.Missions;

    App?.toggleGameplayControls?.(false, () => {
        App?.pet?.stopScriptedState?.();
    });
    App?.setScene?.(App?.scene?.market);
    Missions?.done?.(Missions?.TYPES?.visit_market);

    const randomNpcs = new Array(2).fill(undefined).map((_, i) => {
        const petDef = App?.getRandomPetDef?.(2);
        const npcPet = new Pet(petDef);

        if (i == 1) npcPet.x = 30;
        else {
            npcPet.x = 0;
            npcPet.inverted = true;
        }

        npcPet.stopMove();
        npcPet.triggerScriptedState('eating', App?.INF, null, true);

        return npcPet;
    });

    App?.pet?.triggerScriptedState?.('moving', 2500, null, true, () => {
        App?.setScene?.(App?.scene?.home);
        App?.handlers?.open_market_menu?.();
        App?.toggleGameplayControls?.(true);
        randomNpcs.forEach(npc => npc.removeObject());
    }, Pet?.scriptedEventDrivers?.movingIn?.bind({ pet: App.pet }));
}

/**
 * Invite friend for playdate
 */
export function invitePlaydate(otherPetDef, scene, onEndFn) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const Missions = globalThis.Missions;

    App?.setScene?.(scene ?? App?.scene?.home);
    App?.toggleGameplayControls?.(false);
    otherPetDef.increaseFriendship?.(8);
    const otherPet = new Pet(otherPetDef);
    Missions?.done?.(Missions?.TYPES?.playdate);

    const wantedFriendDef = App?.petDefinition?.friends?.[App?.pet?.stats?.current_want?.item];
    App?.petDefinition?.checkWant?.(otherPetDef == wantedFriendDef, App?.constants?.WANT_TYPES?.playdate);

    otherPet.stopMove();
    otherPet.x = '100%';
    App?.pet?.stopMove?.();
    App.pet.x = 20;

    function task_otherPetMoveIn() {
        otherPet.triggerScriptedState('moving', App?.INF, null, true);
        otherPet.targetX = 80 - otherPet.spritesheet.cellSize;
        App?.pet?.triggerScriptedState?.('idle', 3000, null, true, () => {
            otherPet.stopScriptedState();
            task_playing();
        });
    }

    function task_playing() {
        otherPet.x = 80 - otherPet.spritesheet.cellSize;
        App.pet.x = 20;

        otherPet.stopMove();
        App?.pet?.stopMove?.();

        otherPet.triggerScriptedState('cheering', App?.INF);
        App?.pet?.triggerScriptedState?.('cheering', 5000, null, true, () => {
            otherPet.stopScriptedState();
            task_otherPetMoveOut();
        });
    }

    function task_otherPetMoveOut() {
        otherPet.triggerScriptedState('moving', App?.INF);
        otherPet.targetX = 120;
        App.pet.inverted = true;
        App?.pet?.triggerScriptedState?.('idle_side_uncomfortable', 3000, null, true, () => {
            otherPet.stopScriptedState();
            App.pet.x = '50%';
            App.pet.stats.current_fun += 30;
            switch (random(0, 2)) {
                case 0: App.pet.stats.current_expression += 2; break;
                case 1: App.pet.stats.current_endurance += 2; break;
                case 2: App.pet.stats.current_logic += 2; break;
            }
            App?.pet?.statsManager?.();
            App?.drawer?.removeObject?.(otherPet);
            App?.pet?.playCheeringAnimationIfTrue?.(App?.pet?.hasMoodlet?.('amused'), () => {
                onEndFn?.();
                App?.toggleGameplayControls?.(true);
                App?.setScene?.(App?.scene?.home);
            });
        });
    }

    task_otherPetMoveIn();
}

/**
 * Stay at parents' house
 */
export function stayAtParents(end) {
    const App = globalThis.App;

    App?.sendAnalytics?.('stay_at_parents');

    if (end) {
        App?.toggleGameplayControls?.(true);
        App?.setScene?.(App?.scene?.home);
        App?.pet?.playCheeringAnimation?.();
        App.pet.stats.is_at_parents = false;
        App.pet.stats.current_discipline += random(0, 5);
        return;
    }

    App?.toggleGameplayControls?.(false, () => {
        App?.displayConfirm?.(`Pickup ${App?.petDefinition?.name} from their parents house?`, [
            {
                name: 'yes',
                onclick: () => stayAtParents(true)
            },
            {
                name: 'no',
                class: 'back-btn',
                onclick: () => { }
            }
        ]);
    });

    App?.setScene?.(App?.scene?.parentsHome);
    App.pet.stats.is_at_parents = true;
}

export default {
    goToRestaurant,
    goToPark,
    goToClinic,
    goToWalkwayMall,
    goToArcade,
    goToMarket,
    invitePlaydate,
    stayAtParents,
};
