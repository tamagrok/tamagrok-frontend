/**
 * TamaGROK - Activity Utilities
 * Shared helper functions for activities and minigames
 * 
 * Dependencies: App (global), Object2d, random, randomFromArray, clamp
 */

import { random } from '../utils/random.js';
import { randomFromArray } from '../utils/array.js';
import { clamp } from '../utils/math.js';

/**
 * Display foam transition effect
 */
export function task_foam(middleFn, endFn) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;

    let foam = new Object2d({
        img: 'resources/img/misc/foam_01.png',
        x: 0, y: 0, z: 1001,
        onDraw: (me) => {
            Object2d.animations.flip(me, 400);
        }
    });

    setTimeout(() => foam.setImg('resources/img/misc/foam_02.png'), 500);
    setTimeout(() => foam.setImg('resources/img/misc/foam_03.png'), 1000);
    setTimeout(() => foam.setImg('resources/img/misc/foam_04.png'), 1500);
    setTimeout(() => middleFn?.(), 2000);
    setTimeout(() => foam.setImg('resources/img/misc/foam_03.png'), 3000);
    setTimeout(() => foam.setImg('resources/img/misc/foam_02.png'), 3500);
    setTimeout(() => foam.setImg('resources/img/misc/foam_01.png'), 4000);
    setTimeout(() => App?.drawer?.removeObject?.(foam), 4500);
    setTimeout(() => endFn?.(), 5500);
}

/**
 * End work session and display results
 */
export function task_endWork(elapsedTime, moneyMade) {
    const App = globalThis.App;

    let clampedMoneyMade = clamp(moneyMade, 0, 400);

    App?.displayPopup?.(`${App?.petDefinition?.name} worked for ${elapsedTime} seconds`, 2500, () => {
        if (elapsedTime > 10) {
            App.pet.stats.gold += clampedMoneyMade;
        } else {
            clampedMoneyMade = 0;
        }

        App.pet.stats.current_fun -= elapsedTime / 3.5;
        App.pet.stats.current_expression -= 0.5;
        App.pet.stats.current_logic += 3;

        App?.displayConfirm?.(`${App?.petDefinition?.name} made $${clampedMoneyMade}`, [
            {
                name: 'ok',
                onclick: () => {
                    App?.setScene?.(App?.scene?.home);
                    App?.handlers?.open_works_list?.();
                }
            }
        ]);
    });

    App?.toggleGameplayControls?.(true);
}

/**
 * Spawn floating heart particles
 */
export function task_floatingHearts(num) {
    task_floatingObjects(num, [
        'resources/img/misc/heart_particle_01.png',
        'resources/img/misc/heart_particle_02.png',
    ]);
}

/**
 * Spawn floating object particles
 */
export function task_floatingObjects(num, textures, yRange = [105, 115]) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;

    if (!num) num = random(1, 4);

    for (let i = 0; i < num; i++) {
        let floatSpeed = random(4, 5) * 0.01;
        let swayFloat = 0;
        let swaySpeed = random(2, 20) * 0.001;

        const floatingObject = new Object2d({
            img: randomFromArray(textures),
            z: randomFromArray([0, 100]),
            x: `${random(0, 100)}%`,
            y: `${random(yRange[0], yRange[1])}%`
        });

        floatingObject.onDraw = (me) => {
            if (isNaN(me.y)) return;

            const deltaTime = App?.deltaTime || 16;
            me.y -= floatSpeed * deltaTime;

            swayFloat += swaySpeed * deltaTime;
            me.x += Math.sin(swayFloat) * 2;

            if (me.y < -16) me.removeObject();
        };
    }
}

/**
 * Spawn floating objects without sway
 */
export function task_nonSwayingFloatingObjects(num, textures, yRange = [105, 115]) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;

    if (!num) num = random(1, 4);

    for (let i = 0; i < num; i++) {
        const xPosition = ((i / num) * 100) + random(-2, 7);
        let floatSpeed = random(5, 6) * 0.01;

        const floatingObject = new Object2d({
            img: randomFromArray(textures),
            z: randomFromArray([0, 100]),
            x: `${xPosition}%`,
            y: `${random(yRange[0], yRange[1])}%`
        });

        floatingObject.onDraw = (me) => {
            if (isNaN(me.y)) return;

            const deltaTime = App?.deltaTime || 16;
            me.y -= floatSpeed * deltaTime;

            if (me.y < -16) me.removeObject();
        };
    }
}

/**
 * Handle animals leaving due to low happiness
 */
export function task_handleLeavingAnimals() {
    const App = globalThis.App;

    App?.animals?.list?.forEach(a => a?.handleStatsUpdate?.());

    const leavingAnimals = App?.animals?.list?.filter(a => a?.stats?.current_happiness <= 0) || [];

    if (leavingAnimals.length) {
        App?.displayList?.([
            {
                name: `
                    these animals left because they were neglected:
                    <br><br>
                    ${leavingAnimals.map(animalDef => (`
                        <span style="color: red;">
                            ${animalDef.getFullCSprite()}${animalDef.name}    
                        </span>
                    `)).join('<br>')}
                `,
                type: 'text',
            },
            {
                name: "When animals lose all happiness, they leave. Take better care of them!",
                type: 'info',
            }
        ], null, 'neglect!');

        leavingAnimals.forEach(a => {
            const index = App?.animals?.list?.indexOf(a);
            if (index > -1) App.animals.list.splice(index, 1);
        });

        App.pet.stats.current_fun -= 100;
        App.pet.stats.current_expression -= 2;
    }
}

/**
 * Win skill points from school minigame
 */
export async function task_winSkillPointFromSchool({
    amount = 0,
    hasWon,
    npc = 'resources/img/character/chara_175b.png',
    icon,
} = {}) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const PetDefinition = globalThis.PetDefinition;
    const { TimelineDirector } = await import('./TimelineDirector.js');
    const Missions = globalThis.Missions;

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.classroom);
    App?.toggleGameplayControls?.(false);
    App.pet.staticShadow = false;

    if (hasWon) Missions?.done?.(Missions?.TYPES?.earn_school_points);

    const petMain = new TimelineDirector(App.pet);
    const petClerk = new TimelineDirector(new Pet(new PetDefinition({
        name: 'prize giver',
        sprite: npc,
    })));

    petMain.setPosition({ x: '75%' });
    petMain.setState('idle');
    petClerk.setPosition({ x: '25%' });
    petClerk.setState('idle');

    await TimelineDirector.wait(500);

    const messageBubble = App?.displayMessageBubble?.(`<span class="outlined-icon">${icon}</span>+${amount}`);
    await petMain.bob({ maxCycles: 1, animation: 'shocked' });

    if (hasWon) {
        setTimeout(() => App?.pet?.playSound?.('resources/sounds/cheer_success.ogg', true));
        petMain.setState('cheering_with_icon');
        petClerk.setState('cheering');
    } else {
        setTimeout(() => App?.pet?.playSound?.('resources/sounds/task_fail_01.ogg', true));
        petMain.setState('uncomfortable');
        petClerk.setState('mild_uncomfortable');
        App.pet.stats.current_discipline -= random(2, 6);
    }

    await TimelineDirector.wait(3000);

    petMain.release();
    petClerk.remove();

    App?.setScene?.(App?.scene?.home);
    App?.toggleGameplayControls?.(true);
    globalThis.UI?.clearLastClicked?.();
    messageBubble?.close?.();
    App?.handlers?.open_school_activity_list?.();
}

/**
 * Win money from arcade minigame
 */
export async function task_winMoneyFromArcade({
    amount = 0,
    happiness,
    hasWon,
    npc = 'resources/img/character/chara_175b.png'
} = {}) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const PetDefinition = globalThis.PetDefinition;
    const Object2d = globalThis.Object2d;
    const { TimelineDirector } = await import('./TimelineDirector.js');
    const Missions = globalThis.Missions;

    const moneyBag = new Object2d({
        img: 'resources/img/misc/money_bag_01.png',
        x: '50%', y: '0%', width: 24, height: 24,
        opacity: amount ? 1 : 0,
        targetY: 67,
        onDraw: (me) => me.moveToTarget(0.025),
    });

    App?.toggleGameplayControls?.(false);
    App.pet.staticShadow = false;

    App.pet.stats.gold += amount;
    App.pet.stats.current_fun += happiness ?? (amount / 5);

    if (hasWon) Missions?.done?.(Missions?.TYPES?.win_game);

    const petMain = new TimelineDirector(App.pet);
    const petClerk = new TimelineDirector(new Pet(new PetDefinition({
        name: 'prize giver',
        sprite: npc,
    })));

    petMain.setPosition({ x: '75%' });
    petMain.setState('idle');
    petClerk.setPosition({ x: '25%' });
    petClerk.setState('idle');

    await TimelineDirector.wait(1600);

    const messageBubble = App?.displayMessageBubble?.(`$${amount}`);
    await petMain.bob({ maxCycles: 1, animation: 'shocked' });

    if (hasWon) {
        setTimeout(() => App?.pet?.playSound?.('resources/sounds/cheer_success.ogg', true));
        petMain.setState('cheering_with_icon');
        petClerk.setState('cheering');
    } else {
        setTimeout(() => App?.pet?.playSound?.('resources/sounds/task_fail_01.ogg', true));
        petMain.setState('uncomfortable');
        petClerk.setState('mild_uncomfortable');
        App.pet.stats.current_discipline -= random(2, 8);
    }

    await TimelineDirector.wait(3000);

    moneyBag.removeObject();
    petMain.release();
    petClerk.remove();

    App?.setScene?.(App?.scene?.home);
    App?.toggleGameplayControls?.(true);
    globalThis.UI?.clearLastClicked?.();
    messageBubble?.close?.();
    App?.handlers?.open_game_list?.();
}

export default {
    task_foam,
    task_endWork,
    task_floatingHearts,
    task_floatingObjects,
    task_nonSwayingFloatingObjects,
    task_handleLeavingAnimals,
    task_winSkillPointFromSchool,
    task_winMoneyFromArcade,
};
