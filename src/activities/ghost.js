/**
 * TamaGROK - Ghost/Angel/Devil Activities
 * Activities for ghost pets in the underworld
 * 
 * Dependencies: App (global), Pet, PetDefinition, Object2d, TimelineDirector
 */

import { random } from '../utils/random.js';
import { randomFromArray, shuffleArray } from '../utils/array.js';
import { lerp } from '../utils/math.js';

/**
 * Ghost befriending minigame with word choices
 */
export async function ghost_befriendingGame(otherPetDef) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const PetDefinition = globalThis.PetDefinition;
    const { TimelineDirector } = await import('./TimelineDirector.js');
    const UI = globalThis.UI;

    if (!otherPetDef) otherPetDef = App?.getRandomPetDef?.();
    const isTargetNegative = otherPetDef.stats.is_ghost === PetDefinition.GHOST_TYPE.devil;

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.devil_town_gathering);
    App?.toggleGameplayControls?.(false);

    const main = new TimelineDirector(App.pet);
    const otherPet = new TimelineDirector(new Pet(otherPetDef));

    main.setPosition({ x: '70%' });
    otherPet.setPosition({ x: '30%' });

    const negativeWords = ["cruel", "greedy", "deceitful", "jealous", "arrogant", "spiteful", "manipulative", "selfish", "reckless", "hostile"];
    const positiveWords = ["kind", "gentle", "honest", "loyal", "graceful", "hopeful", "pure", "generous", "patient", "forgiving"];

    App?.displayPopup?.(`Try to use the words that best describe the ${isTargetNegative ? App?.constants?.SPANS?.monster : App?.constants?.SPANS?.angel}`, 3000);
    await TimelineDirector.wait(3000);

    let remainingRounds = 3, wonRounds = 0;

    const showNewRound = () => {
        const screen = UI.empty();
        document.querySelector('.screen-wrapper').appendChild(screen);
        screen.innerHTML = `
            <div class="flex flex-dir-col justify-between height-100p width-full" style="position: absolute; top: 0; left: 0;">
                <div class="inner-padding height-100p flex flex-dir-col justify-between menu-animation">
                    <div class="message-bubble m-0 text-center">
                        <small>
                        <b>${otherPetDef.name}</b>
                        is...
                        </small>
                    </div>
                    <button class="btn message-bubble" id="a1"></button>
                    <button class="btn message-bubble" id="a2"></button>
                    <button class="btn message-bubble" id="a3"></button>
                </div>
            </div>
        `;

        const progressRound = async (isChoiceCorrect) => {
            remainingRounds--;
            if (isChoiceCorrect) wonRounds++;
            screen.remove();

            if (remainingRounds <= 0) {
                const hasWon = wonRounds >= 3;
                const friendSpan = `<div> ${otherPetDef.getCSprite()} <b>${otherPetDef.name}</b> </div>`;

                if (hasWon) {
                    otherPet.setState('cheering');
                    main.setState('blush');
                } else {
                    otherPet.setState('angry');
                    main.setState('uncomfortable');
                }
                await TimelineDirector.wait(2000);

                App?.displayPopup?.(hasWon ? `${friendSpan} was impressed!` : `${friendSpan} was not impressed!`, 2000);
                await TimelineDirector.wait(1900);

                if (hasWon) {
                    App?.displayConfirm?.(`Do you want to add ${friendSpan} to your friends list?`, [
                        {
                            name: 'yes',
                            onclick: () => {
                                App?.petDefinition?.addFriend?.(otherPetDef, 1);
                                App?.displayPopup?.(`${friendSpan} has been added to the friends list!`, 3000);
                            }
                        },
                        {
                            name: 'no',
                            class: 'back-btn',
                            onclick: () => { }
                        }
                    ]);
                }

                App?.fadeScreen?.({
                    middleFn: () => {
                        main.release();
                        otherPet.remove();
                        App?.toggleGameplayControls?.(true);
                        App?.handlers?.open_devil_town_activity_list?.(true);
                    }
                });

                return;
            }

            showNewRound();
        };

        const buttons = screen.querySelectorAll('button');

        let targetBucket = isTargetNegative ? negativeWords : positiveWords;
        const randomTargetWord = randomFromArray(targetBucket);
        let randomNonTargetWords = [];

        while (randomNonTargetWords.length < buttons.length - 1) {
            const word = randomFromArray(isTargetNegative ? positiveWords : negativeWords);
            if (randomNonTargetWords.includes(word)) continue;
            randomNonTargetWords.push(word);
        }

        const shuffledButtons = shuffleArray([...buttons]);
        shuffledButtons[0].textContent = randomTargetWord;
        shuffledButtons[0].onclick = () => progressRound(true);

        shuffledButtons.slice(1).forEach((btn, i) => {
            btn.textContent = randomNonTargetWords[i];
            btn.onclick = () => progressRound(false);
        });
    };

    showNewRound();
}

/**
 * Angel grants wish activity
 */
export async function angel_grantWish(otherPetDef) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const Object2d = globalThis.Object2d;
    const { TimelineDirector } = await import('./TimelineDirector.js');

    if (!otherPetDef) otherPetDef = App?.getRandomPetDef?.();

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.angel_town_room);
    App?.toggleGameplayControls?.(false);

    otherPetDef.increaseFriendship(20);

    const otherPet = new TimelineDirector(new Pet(otherPetDef));
    const main = new TimelineDirector(App.pet);

    main.setPosition({ x: '30%' });
    otherPet.setPosition({ x: '100%' });
    otherPet.actor.staticShadow = false;
    await otherPet.moveTo({ x: '70%', speed: 0.02 });

    await TimelineDirector.wait(500);

    const wantedFood = randomFromArray(Object.keys(App?.definitions?.food || {}));
    const wantedFoodDef = App?.definitions?.food?.[wantedFood];

    otherPet.setState('mild_uncomfortable');
    otherPet.actor.showThought('food', wantedFood, 1500);
    await TimelineDirector.wait(1000);

    otherPet.setState('idle');
    main.setState('blush');

    await TimelineDirector.wait(1000);

    const foodObject = new Object2d({
        image: App?.preloadedResources?.[App?.constants?.FOOD_SPRITESHEET],
        spritesheet: {
            ...App?.constants?.FOOD_SPRITESHEET_DIMENSIONS,
            cellNumber: wantedFoodDef?.sprite
        },
        scale: 0,
        x: '50%',
        y: '50%',
        onDraw: (me) => {
            const deltaTime = App?.deltaTime || 16;
            me.scale = lerp(me.scale, 1, 0.001 * deltaTime);
        },
    });

    const shine = new Object2d({
        img: 'resources/img/misc/light_rays_03.png',
        x: '50%',
        y: '50%',
        rotation: 0,
        composite: 'screen',
        scale: 0,
        onDraw: (me) => {
            const deltaTime = App?.deltaTime || 16;
            me.rotation += 0.05 * deltaTime;
            me.scale = lerp(me.scale, 0.5, 0.001 * deltaTime);
        }
    });

    otherPet.setState('shocked');
    await TimelineDirector.wait(1000);
    otherPet.setState('cheering');

    await TimelineDirector.wait(5000);

    App?.fadeScreen?.({
        middleFn: () => {
            main.setPosition({ x: '50%' });
            main.release();
            otherPet.remove();
            foodObject.removeObject();
            shine.removeObject();
            App?.setScene?.(App?.scene?.home);
            App?.toggleGameplayControls?.(true);
            App?.pet?.playCheeringAnimation?.();
        },
    });
}

/**
 * Angel bless activity
 */
export async function angel_bless(otherPetDef) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const Object2d = globalThis.Object2d;
    const { TimelineDirector } = await import('./TimelineDirector.js');
    const { task_floatingObjects } = await import('./utils.js');

    if (!otherPetDef) otherPetDef = App?.getRandomPetDef?.();

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.angel_town_room);
    App?.toggleGameplayControls?.(false);

    otherPetDef.increaseFriendship(15);

    const otherPet = new TimelineDirector(new Pet(otherPetDef));
    const main = new TimelineDirector(App.pet);

    main.setPosition({ x: '30%' });
    otherPet.setPosition({ x: '100%' });
    otherPet.actor.staticShadow = false;
    await otherPet.moveTo({ x: '70%', speed: 0.02 });

    await TimelineDirector.wait(500);
    task_floatingObjects(10, ['resources/img/misc/yellow_star_01.png'], [50, App?.drawer?.bounds?.height || 128]);

    main.setState('kissing');
    main.lookAt(true);
    otherPet.setState('blush');

    await TimelineDirector.wait(1000);

    main.setState('blush');
    otherPet.setState('cheering');
    otherPet.actor.showOutline('yellow');

    const shine = new Object2d({
        img: 'resources/img/misc/light_rays_03.png',
        x: '70%',
        y: '80%',
        rotation: 0,
        composite: 'screen',
        scale: 0,
        onDraw: (me) => {
            const deltaTime = App?.deltaTime || 16;
            me.rotation += 0.05 * deltaTime;
            me.scale = lerp(me.scale, 2, 0.001 * deltaTime);
        }
    });

    task_floatingObjects(20, ['resources/img/misc/yellow_star_01.png'], [50, App?.drawer?.bounds?.height || 128]);

    await TimelineDirector.wait(3000);

    App?.fadeScreen?.({
        middleFn: () => {
            main.setPosition({ x: '50%' });
            main.release();
            otherPet.remove();
            shine.removeObject();
            App?.setScene?.(App?.scene?.home);
            App?.toggleGameplayControls?.(true);
            App?.pet?.playCheeringAnimation?.();
        },
    });
}

/**
 * Demon whisper activity
 */
export async function demon_whisper(otherPetDef) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const { TimelineDirector } = await import('./TimelineDirector.js');

    if (!otherPetDef) otherPetDef = App?.getRandomPetDef?.();

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.home);
    App?.toggleGameplayControls?.(false);

    otherPetDef.increaseFriendship(random(-5, 5));

    const otherPet = new TimelineDirector(new Pet(otherPetDef));
    const main = new TimelineDirector(App.pet);

    main.setPosition({ x: '30%' });
    otherPet.setPosition({ x: '100%' });
    otherPet.actor.staticShadow = false;
    await otherPet.moveTo({ x: '70%', speed: 0.02 });

    await TimelineDirector.wait(250);
    main.setState('eating');
    main.lookAt(true);

    App?.pet?.say?.(randomFromArray([
        '𒋦𒍹𒄦',
        '꧁⎝ 𓆩༺✧༻𓆪 ⎠꧂',
        '𖤍𒅒𒈔𒅒𒇫𒄆',
    ]), 2500);

    await TimelineDirector.wait(50);
    App?.playSound?.('resources/sounds/shock.ogg', true);
    await otherPet.bob({ animation: 'shocked', maxCycles: 2 });
    await TimelineDirector.wait(2000);
    main.setState('idle');
    await otherPet.moveTo({ x: '0%' });
    await otherPet.moveTo({ x: '100%' });
    main.moveTo({ x: '50%', speed: 0.02 });
    await otherPet.moveTo({ x: '0%' });
    await otherPet.moveTo({ x: '150%' });

    main.setState('idle');

    await TimelineDirector.wait(500);

    App?.fadeScreen?.({
        middleFn: () => {
            main.setPosition({ x: '50%' });
            main.release();
            otherPet.remove();
            App?.setScene?.(App?.scene?.home);
            App?.toggleGameplayControls?.(true);
            App?.pet?.playCheeringAnimation?.();
        },
    });
}

/**
 * Demon scare activity
 */
export async function demon_scare(otherPetDef) {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const { TimelineDirector } = await import('./TimelineDirector.js');

    if (!otherPetDef) otherPetDef = App?.getRandomPetDef?.();

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.home);
    App?.toggleGameplayControls?.(false);

    otherPetDef.increaseFriendship(-random(2, 5));

    const otherPet = new TimelineDirector(new Pet(otherPetDef));
    const main = new TimelineDirector(App.pet);

    main.setPosition({ x: '150%' });
    otherPet.setPosition({ x: '100%' });
    otherPet.actor.staticShadow = false;
    await otherPet.moveTo({ x: '50%', speed: 0.02 });

    await TimelineDirector.wait(250);
    main.setPosition({ x: '30%' });
    main.fade({ target: main.actor.opacity, from: 0.01, speed: 0.005 });
    otherPet.setState('idle_side');
    otherPet.lookAt(true);
    await TimelineDirector.wait(750);
    otherPet.setState('mild_uncomfortable');
    main.setPosition({ x: '150%' });
    await TimelineDirector.wait(750);
    main.setPosition({ x: '70%' });
    main.fade({ target: main.actor.opacity, from: 0.01, speed: 0.005 });
    otherPet.setState('idle_side');
    otherPet.lookAt(false);
    await TimelineDirector.wait(750);
    otherPet.setState('mild_uncomfortable');
    main.setPosition({ x: '150%' });
    await TimelineDirector.wait(750);
    otherPet.setState('idle_side');
    otherPet.lookAt(false);
    await TimelineDirector.wait(750);
    otherPet.lookAt(true);
    main.setPosition({ x: '70%' });
    await TimelineDirector.wait(100);
    otherPet.bob({ animation: 'shocked', landAnimation: 'shocked', maxCycles: 1 });
    otherPet.moveTo({ disableMoveAnimation: true, x: '30%' });
    main.lookAt(false);
    App?.pet?.playSound?.('resources/sounds/jump.ogg');
    await main.bob({ animation: 'angry', landAnimation: 'idle_side', maxCycles: 1 });
    await TimelineDirector.wait(200);
    main.setState('cheering');
    otherPet.setState('uncomfortable');

    await TimelineDirector.wait(1500);

    App?.fadeScreen?.({
        middleFn: () => {
            main.setPosition({ x: '50%' });
            main.release();
            otherPet.remove();
            App?.setScene?.(App?.scene?.home);
            App?.toggleGameplayControls?.(true);
            App?.pet?.playCheeringAnimation?.();
        }
    });
}

export default {
    ghost_befriendingGame,
    angel_grantWish,
    angel_bless,
    demon_whisper,
    demon_scare,
};
