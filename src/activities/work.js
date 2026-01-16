/**
 * TamaGROK - Work Activities
 * Stand work, office work, and related job activities
 * 
 * Dependencies: App (global), Pet, PetDefinition, Object2d
 */

import { random } from '../utils/random.js';
import { randomFromArray } from '../utils/array.js';

/**
 * Stand work - sell items at a booth
 */
export function standWork() {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const Pet = globalThis.Pet;

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.stand);
    App?.definitions?.achievements?.work_x_times?.advance?.();

    const backgroundMusic = App?.playAdvancedSound?.({
        loop: true,
        src: 'resources/sounds/work_track_01.ogg'
    });

    let totalMoneyMade = 0;

    const standObject = new Object2d({
        img: 'resources/img/misc/stand_01_booth.png',
        x: 0, y: 0, z: 19
    });

    App?.toggleGameplayControls?.(false, () => {
        App?.pet?.stopScriptedState?.();
    });

    function spawnCustomer() {
        const standDuration = random(2000, 5000);

        const badAnimations = ['angry'];
        const midAnimations = ['uncomfortable', 'shocked'];
        const goodAnimations = ['eating', 'cheering'];

        let possibleAnimations = [...goodAnimations, ...midAnimations, ...badAnimations];

        const negativeMoodlets =
            (App?.pet?.hasMoodlet?.('hungry') ? 1 : 0) +
            (App?.pet?.hasMoodlet?.('bored') ? 1 : 0) +
            (App?.pet?.hasMoodlet?.('sick') ? 1 : 0) +
            (App?.pet?.hasMoodlet?.('sleepy') ? 1 : 0);

        if (negativeMoodlets && negativeMoodlets <= 2) {
            possibleAnimations = [...midAnimations, ...goodAnimations];
        } else if (negativeMoodlets && negativeMoodlets <= 4) {
            possibleAnimations = [...badAnimations, ...midAnimations];
        } else {
            possibleAnimations = [...goodAnimations];
        }

        const currentAnimation = randomFromArray(possibleAnimations);

        switch (currentAnimation) {
            case "eating":
            case "cheering":
                totalMoneyMade += random(8, 12);
                break;
            case "shocked":
            case "uncomfortable":
                totalMoneyMade += random(3, 5);
                break;
            case "angry":
                totalMoneyMade += 2;
                break;
        }

        const otherPet = new Pet(App?.getRandomPetDef?.(random(1, 2)));
        otherPet.stopMove();
        otherPet.x = -32;
        otherPet.y = '100%';
        otherPet.z = 20;
        otherPet.inverted = true;
        otherPet.targetX = 8;

        App?.pet?.setState?.('idle_side');

        otherPet.triggerScriptedState('moving', 4000, 0, true, () => {
            otherPet.stopMove();
            otherPet.x = 8;
            App?.pet?.setState?.('eating');
            otherPet.triggerScriptedState(currentAnimation, standDuration, 0, true, () => {
                otherPet.targetX = -100;
                App?.pet?.setState?.('idle');
                App?.playSound?.('resources/sounds/task_complete.ogg', true);
                otherPet.triggerScriptedState('moving', 5000, 0, true, () => {
                    otherPet.removeObject();
                });
            });
        });

        return otherPet;
    }

    App?.pet?.stopMove?.();
    App.pet.x = '68%';
    App.pet.y = '70%';
    App.pet.inverted = false;

    const startTime = Date.now();
    let nextCustomerSpawnTime = Date.now() + random(0, 8000);
    let currentCustomer;

    App?.pet?.triggerScriptedState?.('idle', 200000, 0, true, async () => {
        backgroundMusic?.stop?.();
        standObject.removeObject();
        const elapsedTime = Math.round((Date.now() - startTime) / 1000);
        const { task_endWork } = await import('./utils.js');
        task_endWork(elapsedTime, totalMoneyMade);
        currentCustomer?.removeObject?.();
    }, () => {
        if (Date.now() > nextCustomerSpawnTime) {
            nextCustomerSpawnTime = Date.now() + random(8000, 45000);
            currentCustomer = spawnCustomer();
        }
    });
}

/**
 * Office work - type at a desk
 */
export function officeWork() {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.office);
    App?.definitions?.achievements?.work_x_times?.advance?.();

    const backgroundMusic = App?.playAdvancedSound?.({
        loop: true,
        src: 'resources/sounds/work_track_01.ogg'
    });

    const dynamicBackground = new Object2d({
        img: 'resources/img/background/house/office_01.png',
        x: 0, y: 0,
        spritesheet: {
            cellSize: App?.drawer?.bounds?.width || 128,
            cellNumber: 2,
            rows: 1,
            columns: 3
        },
        onDraw: (me) => Object2d.animations.cycleThroughFrames(me, 250, true),
    });

    App?.toggleGameplayControls?.(false, () => {
        App?.pet?.stopScriptedState?.();
    });

    App?.pet?.stopMove?.();
    App.pet.inverted = true;
    App.pet.x = '53%';
    App.pet.y = '78%';

    const startTime = Date.now();

    App?.pet?.triggerScriptedState?.('eating', 200000, false, true, async () => {
        backgroundMusic?.stop?.();
        dynamicBackground.removeObject();
        const elapsedTime = Math.round((Date.now() - startTime) / 1000);
        const { task_endWork } = await import('./utils.js');
        task_endWork(elapsedTime, Math.round(elapsedTime / 2.5));
    }, (me) => {
        if (random(0, 50)) return;
        me.setState(randomFromArray(['eating', 'sitting']));
    });
}

export default {
    standWork,
    officeWork,
};
