/**
 * TamaGROK - Arcade Minigames
 * All minigame activities (flags, dog washing, plant matching, bar timing, etc.)
 * 
 * Dependencies: App (global), Pet, PetDefinition, Object2d, UI
 */

import { random } from '../utils/random.js';
import { randomFromArray, shuffleArray } from '../utils/array.js';
import { clamp } from '../utils/math.js';

/**
 * Flags minigame - click when both flags are raised
 */
export async function flagsGame() {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const UI = globalThis.UI;
    const { task_winMoneyFromArcade } = await import('./utils.js');

    App?.closeAllDisplays?.();
    App?.petDefinition?.checkWant?.(true, App?.constants?.WANT_TYPES?.minigame);
    App?.sendAnalytics?.('minigame_flags');

    App?.toggleGameplayControls?.(false, () => { });
    App?.setScene?.(App?.scene?.full_grass);

    App?.pet?.triggerScriptedState?.('idle', App?.INF, null, true);
    App?.pet?.stopMove?.();
    App.pet.x = '50%';
    App.pet.y = '70%';

    const screen = UI.empty();
    document.querySelector('.screen-wrapper').appendChild(screen);
    screen.innerHTML = `
    <div class="width-full" style="position: absolute; top: 0; left: 0;">
        <div class="flex-container" style="justify-content: space-between; padding: 4px">
            <div class="flex flex-dir-row" id="score"></div>
        </div>
    </div>
    `;

    const parent = new Object2d({});
    const baseFlagConfig = {
        img: 'resources/img/misc/flag_01.png',
        parent,
        y: '50%',
        z: App?.constants?.ACTIVE_PET_Z - 0.1,
        width: 38,
        height: 39,
        onDraw: (me) => me.opacity = me.parent.opacity,
    };

    const rightFlag = new Object2d({ x: '65%', inverted: false, ...baseFlagConfig });
    const leftFlag = new Object2d({ x: '35%', inverted: true, ...baseFlagConfig });

    const possibleRotations = [0, 45, 90];
    const winFrameRotation = 90;
    let isWinFrame = false, currentDelayMs = 800, scoreArray = new Array(3).fill(undefined), paused = false, cyclesWithoutWinFrame = 0;
    let nextPoseUpdate = App?.time || 0;

    const updateUI = () => {
        const scoreElement = screen.querySelector('#score');
        scoreElement.innerHTML = scoreArray.map(state => `
            <div class="score-circle ${state !== undefined ? (state ? 'green' : 'red') : ''}"></div>
        `).join(' ');
    };
    updateUI();

    const endFn = () => {
        screen.remove();
        App?.unregisterOnDrawEvent?.(driverFn);
        App?.toggleGameplayControls?.(false);
        parent.removeObject();
        App?.reloadScene?.();

        const winScore = scoreArray.filter(e => e === true).length;
        task_winMoneyFromArcade({
            amount: winScore * 20,
            hasWon: winScore >= 2,
            happiness: winScore * 3,
        });
    };

    const driverFn = App?.registerOnDrawEvent?.(() => {
        if (App?.mouse?.isDown && !paused) {
            const scoreIndex = scoreArray.findIndex(e => e === undefined);
            parent.opacity = 0.25;
            App.mouse.isDown = false;
            nextPoseUpdate = (App?.time || 0) + 2000;

            if (isWinFrame) {
                App?.pet?.setState?.('cheering');
                currentDelayMs = clamp(currentDelayMs - 210, 250, 1000);
            } else {
                App?.pet?.setState?.('uncomfortable');
            }

            scoreArray[scoreIndex] = isWinFrame;
            updateUI();
            isWinFrame = false;
            cyclesWithoutWinFrame = 0;
            paused = true;
        }

        if ((App?.time || 0) <= nextPoseUpdate) return;
        nextPoseUpdate = (App?.time || 0) + currentDelayMs;

        if (scoreArray.every(e => e !== undefined)) {
            return endFn();
        }

        paused = false;
        parent.opacity = 1;
        App?.pet?.setState?.('idle');

        let rightFlagRotation = randomFromArray(possibleRotations.filter(rot => rot !== rightFlag.rotation));
        let leftFlagRotation = -randomFromArray(possibleRotations.filter(rot => rot !== -leftFlag.rotation));

        if (cyclesWithoutWinFrame > 5) {
            rightFlagRotation = winFrameRotation;
            leftFlagRotation = -winFrameRotation;
        }

        rightFlag.rotation = rightFlagRotation;
        leftFlag.rotation = leftFlagRotation;

        isWinFrame = [rightFlag, leftFlag].every(flag => Math.abs(flag.rotation) === winFrameRotation);

        if (isWinFrame) {
            App?.pet?.setState?.('shocked');
            App?.playSound?.('resources/sounds/cute.ogg');
            App?.vibrate?.();
            cyclesWithoutWinFrame = 0;
        } else {
            App?.playSound?.('resources/sounds/ui_click_04.ogg');
            cyclesWithoutWinFrame++;
        }
    });
}

/**
 * Dog washing minigame
 */
export async function dogWashingGame() {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const Animal = globalThis.Animal;
    const { task_winMoneyFromArcade } = await import('./utils.js');

    App?.closeAllDisplays?.();
    App?.petDefinition?.checkWant?.(true, App?.constants?.WANT_TYPES?.minigame);
    App?.sendAnalytics?.('minigame_dog_washing');
    App?.setScene?.(App?.scene?.animalBathroom);
    App?.toggleGameplayControls?.(false);
    App?.pet?.stopMove?.();
    App.pet.x = '35%';
    App.pet.y = '82%';
    App.pet.inverted = true;
    App?.pet?.triggerScriptedState?.('idle_side', App?.INF, null, true);

    let remainingTime = 10;
    let score = 0;
    const buttonSizePx = 64;

    const screen = App?.displayEmpty?.();
    screen.style.background = 'transparent';
    screen.innerHTML = `
        <div class="mini-game-ui flex align-center justify-between">
            <div class="flex align-center">
                <i style="margin-right: 4px;" class="fa-solid fa-stopwatch icon"></i>
                <div id="timeRemaining">
                    <span class="opacity-half">${remainingTime}</span>
                </div>
            </div>
            <div class="flex align-center">
                <i style="margin-right: 4px;" class="fa-solid fa-hands-wash icon"></i>
                <div id="score">${score}</div>
            </div>
        </div>
        <button style="width: ${buttonSizePx}px; height: ${buttonSizePx}px" class="dog-washing-button">
            <i class="fa-solid fa-hands-wash fa-2x"></i>
        </button>
    `;

    const washActionButton = screen.querySelector('.dog-washing-button');
    const repositionAction = () => {
        const bounds = {
            width: washActionButton.parentElement.clientWidth - buttonSizePx - 2,
            height: washActionButton.parentElement.clientHeight - buttonSizePx - 2
        };
        const position = {
            x: random(0, bounds.width),
            y: random(0, bounds.height),
        };
        washActionButton.style.top = `${position.x}px`;
        washActionButton.style.left = `${position.y}px`;
    };
    repositionAction();

    const onEndFn = () => {
        screen.close();
        animal.removeObject();
        App.pet.y = '100%';
        const moneyWon = Math.floor(score * 2.3);
        const hasWon = score > 18;
        if (hasWon) {
            App?.definitions?.achievements?.perfect_minigame_petgroom_win_x_times?.advance?.();
        }
        task_winMoneyFromArcade({
            amount: moneyWon,
            hasWon: hasWon,
            happiness: score * 1.2,
        });
    };

    let timerFn;
    const animal = new Animal(App?.getRandomAnimalDef?.('dog'));
    animal.triggerScriptedState('sitting', App?.INF, null, true);
    animal.y = '82%';
    animal.x = '65%';

    const advanceProgress = () => {
        if (!timerFn) {
            timerFn = setInterval(() => {
                remainingTime--;
                if (remainingTime <= 0) {
                    remainingTime = 0;
                    clearInterval(timerFn);
                    onEndFn();
                    return;
                }
                screen.querySelector('#timeRemaining').textContent = remainingTime;
            }, 1000);
            screen.querySelector('#timeRemaining').textContent = remainingTime;
        }

        const foam = new Object2d({
            img: 'resources/img/misc/foam_single.png',
            x: (animal.x - 6) + random(-4, 4),
            y: (animal.y - 18) + random(-4, 4),
            scale: random(5, 10) * 0.1, opacity: 1, z: 10,
            onDraw: (me) => {
                Object2d.animations.flip(me);
                Object2d.animations.bob(me);
                Object2d.animations.pulseScale(me, 0.1, 0.01);
                me.scale -= 0.0005 * (App?.deltaTime || 16);
                me.opacity -= 0.0005 * (App?.deltaTime || 16);
                if (me.opacity <= 0) me.removeObject();
            }
        });
        score++;
        screen.querySelector('#score').textContent = score;
    };

    washActionButton.onclick = () => {
        repositionAction();
        advanceProgress();
    };
}

/**
 * Bar timing minigame
 */
export function barTimingGame() {
    const App = globalThis.App;
    const { task_winMoneyFromArcade } = import('./utils.js');

    App?.closeAllDisplays?.();
    App?.toggleGameplayControls?.(false);
    App?.petDefinition?.checkWant?.(true, App?.constants?.WANT_TYPES?.minigame);
    App?.sendAnalytics?.('minigame_bar_timing');
    App?.setScene?.(App?.scene?.arcade_game01);

    let screen = App?.displayEmpty?.();
    screen.innerHTML = `
    <div class="flex-container flex-row-down height-100p" style="background: url(${App?.scene?.arcade_game01?.image});background-size: contain;image-rendering: pixelated;">
        <div class="timing-bar-container">
            <div class="timing-bar-rod"></div>
            <div class="timing-bar-rod"></div>
            <div class="timing-bar-rod"></div>
            <div class=timing-bar-cursor></div>
        </div>
    </div>
    `;

    const cursor = screen.querySelector('.timing-bar-cursor');

    let moneyWon = 0, round = 0, roundsWin = 0;
    let cursorSpeed = 0.19;
    let cursorCurrentPos = 0;

    const reset = () => {
        cursorCurrentPos = 0;
        cursor.style.opacity = 1;
    };
    reset();

    App.onDraw = () => {
        cursorCurrentPos += cursorSpeed * (App?.deltaTime || 16);
        if (cursorCurrentPos >= 98 || cursorCurrentPos <= 0) {
            cursorSpeed *= -1;
            cursorCurrentPos = clamp(cursorCurrentPos, 0, 100);
            App?.playSound?.('resources/sounds/ui_click_04.ogg', true);
        }
        cursor.style.left = `${cursorCurrentPos}%`;
    };

    screen.onclick = async () => {
        if (cursorSpeed == 0) return;

        cursorSpeed = 0;
        cursor.style.opacity = 0.3;

        if (cursorCurrentPos >= 90) {
            App?.playSound?.('resources/sounds/ui_click_03.ogg', true);
            App?.vibrate?.(80);
            moneyWon += 20;
            roundsWin++;
        } else if (cursorCurrentPos >= 70) {
            App?.playSound?.('resources/sounds/ui_click_01.ogg', true);
            moneyWon += 3;
        } else {
            App?.playSound?.('resources/sounds/ui_click_01.ogg', true);
            moneyWon -= 5;
            moneyWon = clamp(moneyWon, 0, 999);
        }

        round++;

        if (round === 3) {
            setTimeout(async () => {
                screen.close();
                App.onDraw = null;
                if (roundsWin === 3) {
                    App?.definitions?.achievements?.perfect_minigame_rodrush_win_x_times?.advance?.();
                }
                const { task_winMoneyFromArcade } = await import('./utils.js');
                task_winMoneyFromArcade({
                    amount: moneyWon,
                    happiness: roundsWin * 10,
                    hasWon: roundsWin >= 2
                });
            }, 500);
        } else {
            setTimeout(() => {
                reset();
                cursorSpeed = round === 1 ? 0.27 : 0.37;
            }, 500);
        }
    };
}

/**
 * Falling stuff minigame - catch hearts, avoid poop
 */
export function fallingStuffGame() {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const UI = globalThis.UI;

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.park);
    App?.toggleGameplayControls?.(false);
    App?.petDefinition?.checkWant?.(true, App?.constants?.WANT_TYPES?.minigame);
    App?.sendAnalytics?.('minigame_falling_stuff');
    App.mouse.x = null;

    App.pet.speedOverride = 0.07;
    App.pet.x = '50%';
    App?.pet?.stopMove?.();

    App?.pet?.triggerScriptedState?.('idle', 99999999, 0, true, null, (pet) => {
        if (App?.mouse?.x === null) return;

        const center = App.mouse.x - pet.spritesheet.cellSize / 2;

        if (pet.x != center) {
            const diff = pet.x - center;
            pet.inverted = diff <= 0;
            pet.targetX = center;
            if (Math.abs(diff) > 0.5) pet.setState('moving');
        } else {
            pet.setState('idle_side');
        }
    });

    let lives = 2, moneyWon = 0;
    let nextSpawnMs = 0, projectileSpeed = 0.05, spawnDelay = 1250;
    const petHeight = 80 - App?.pet?.spritesheet?.cellSize / 1.2;
    const petWidth = 32 / 2;

    const spawnerObject = new Object2d({
        x: -999, y: -999,
        onDraw: () => {
            const lastTime = App?.lastTime || 0;
            if (lastTime > nextSpawnMs) {
                nextSpawnMs = lastTime + spawnDelay;

                projectileSpeed += 0.0018;
                if (projectileSpeed > 0.15) projectileSpeed = 0.15;
                spawnDelay -= 20;
                if (spawnDelay < 800) spawnDelay = 800;

                const xPercentage = randomFromArray(['10%', '37%', '63%', '90%']);
                const isCurrentFaulty = random(0, 3) == 1;

                new Object2d({
                    parent: spawnerObject,
                    img: isCurrentFaulty ? 'resources/img/misc/falling_poop.png' : 'resources/img/misc/heart_particle_01.png',
                    y: -20, x: xPercentage, rotation: random(0, 180), z: 6, width: 15, height: 13,
                    speed: projectileSpeed,
                    onDraw: (me) => {
                        const xCenter = me.x - me.width / 2;
                        me.y += me.speed * (App?.deltaTime || 16);
                        me.rotation += me.speed * (App?.deltaTime || 16);

                        if (
                            me.y > petHeight && me.y < 80 &&
                            xCenter > App.pet.x - petWidth && xCenter < App.pet.x + petWidth
                        ) {
                            spawnSmoke(xCenter, me.y);
                            me.removeObject();
                            me.setImg('resources/img/misc/heart_particle_02.png');
                            score(isCurrentFaulty);
                        }

                        if (me.y > 90) me.removeObject();
                    }
                });
            }
        }
    });

    const spawnSmoke = (x, y) => {
        new Object2d({
            img: 'resources/img/misc/foam_single.png',
            x, y, z: 6, opacity: 1, scale: 1.2,
            onDraw: (me) => {
                const dt = App?.deltaTime || 16;
                me.rotation += 0.1 * dt;
                me.opacity -= 0.001 * dt;
                me.scale -= 0.001 * dt;
                me.y -= 0.01 * dt;
                if (me.opacity <= 0.1 || me.scale <= 0.1) me.removeObject();
            }
        });
    };

    const screen = UI.empty();
    document.querySelector('.screen-wrapper').appendChild(screen);
    screen.innerHTML = `
    <div class="width-full" style="position: absolute; bottom: 0; left: 0;">
        <div class="flex-container" style="justify-content: space-between; padding: 4px">
            <div class="flex-container mini-game-ui">
                $
                <div id="moneyWon">${moneyWon}</div>
            </div>
            <div class="flex-container">
                <div id="lives">${lives}</div>
            </div>
        </div>
    </div>
    `;

    const uiMoneyWon = screen.querySelector('#moneyWon');
    const uiLives = screen.querySelector('#lives');

    const updateUI = () => {
        uiMoneyWon.textContent = moneyWon;
        uiLives.innerHTML = new Array(lives).fill('').map(() => {
            return `<img src="resources/img/misc/heart_particle_01.png"></img>`;
        }).join(' ');
    };
    updateUI();

    const finish = async () => {
        screen.remove();
        spawnerObject.removeObject();
        if (moneyWon >= App?.definitions?.achievements?.perfect_minigame_catch_win_x_gold?.required) {
            App?.definitions?.achievements?.perfect_minigame_catch_win_x_gold?.advance?.();
        }
        const { task_winMoneyFromArcade } = await import('./utils.js');
        task_winMoneyFromArcade({
            amount: moneyWon,
            hasWon: moneyWon > 30,
            happiness: moneyWon / 6,
        });
    };

    const score = (faulty) => {
        if (faulty) {
            App?.playSound?.('resources/sounds/sad.ogg', true);
            lives--;
            if (lives == 0) {
                lives = 0;
                finish();
            }
        } else {
            App?.playSound?.('resources/sounds/cute.ogg', true);
            moneyWon += random(1, 3);
        }
        updateUI();
    };
}

/**
 * Plant matching memory minigame
 */
export async function plantMatchingGame() {
    const App = globalThis.App;
    const Plant = globalThis.Plant;
    const UI = globalThis.UI;
    const { task_winMoneyFromArcade } = await import('./utils.js');

    App?.petDefinition?.checkWant?.(true, App?.constants?.WANT_TYPES?.minigame);
    App?.sendAnalytics?.('minigame_plant_matching');

    const getRandomPlant = () => randomFromArray(Object.keys(App?.definitions?.plant || {}));

    const appendNonRepeatedPlant = (list = []) => {
        let newPlant;
        while (true) {
            newPlant = getRandomPlant();
            if (!list.includes(newPlant)) break;
        }
        return [...list, newPlant];
    };

    const getListOfNonRepeatedPlants = (list = [], length = 4) => {
        let newList = [...list];
        for (let i = 0; i < length; i++) {
            newList = appendNonRepeatedPlant(newList);
        }
        return newList;
    };

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.arcade);
    App?.toggleGameplayControls?.(false);
    App?.pet?.stopMove?.();
    App.pet.x = '50%';
    App?.pet?.triggerScriptedState?.('idle', App?.INF, null, true);

    const targetList = getListOfNonRepeatedPlants([], 4);
    const selectionLists = targetList.map(item => shuffleArray(getListOfNonRepeatedPlants([item], 3)));

    const mainListUI = App?.display2xGrid?.(targetList.map((name, index) => ({
        name: `
            ${Plant?.getCSprite?.(name, Plant?.AGE?.grown, 'x2 blink')}
            <span class="absolute-fullscreen m">${index + 1}</span>
        `,
        class: 'disabled',
    })));

    await App?.wait?.(4000);
    mainListUI?.close?.();

    App?.displayPopup?.('Wait...', 1000);
    await App?.wait?.(1000);
    App?.displayPopup?.('Go!', 1000);
    await App?.wait?.(1000);

    const userSelectedList = [];
    const checkIndex = (name, index) => targetList[index] === name;

    const advanceProgress = async (name) => {
        userSelectedList.push(name);
        const correctChoices = userSelectedList.reduce((sum, current, currentIndex) => checkIndex(current, currentIndex) ? sum + 1 : sum, 0);

        const latestIndex = userSelectedList.length - 1;
        const isCorrect = checkIndex(name, latestIndex);

        if (isCorrect) setTimeout(() => App?.playSound?.('resources/sounds/ui_click_03.ogg', true));

        App?.displayPopup?.(isCorrect ? `Correct ${App?.getIcon?.('check')}` : `Incorrect ${App?.getIcon?.('times')}`, 1000);
        await App?.wait?.(1000);

        if (userSelectedList.length === targetList.length) {
            App?.displayPopup?.(`${correctChoices}/${targetList.length}`, 3000);
            await App?.wait?.(2000);
            App?.closeAllDisplays?.();

            if (correctChoices === targetList.length) {
                App?.definitions?.achievements?.perfect_minigame_cropmatch_win_x_times?.advance?.();
            }

            const moneyWon = Math.max((correctChoices - 1) * 20, 0);
            task_winMoneyFromArcade({
                amount: moneyWon,
                happiness: moneyWon / 5,
                hasWon: Boolean(moneyWon)
            });
        }
    };

    selectionLists
        .slice()
        .reverse()
        .forEach((list, index) => {
            const currentList = App?.display2xGrid?.(
                list.map((name) => ({
                    name: Plant?.getCSprite?.(name, Plant?.AGE?.grown, 'x2'),
                    onclick: () => advanceProgress(name)
                }))
            );

            UI.create({
                componentType: 'div',
                className: 'absolute-fullscreen pointer-events-none flex-container',
                parent: currentList,
                children: [
                    {
                        textContent: Math.abs((index + 1) - targetList.length) + 1,
                        className: 'surface-stylized inner-padding'
                    }
                ]
            });
        });
}

/**
 * Opponent mimic game - guess which direction NPC will turn
 */
export function opponentMimicGame() {
    const App = globalThis.App;
    const Pet = globalThis.Pet;
    const PetDefinition = globalThis.PetDefinition;

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.arcade);
    App?.toggleGameplayControls?.(false);
    App?.petDefinition?.checkWant?.(true, App?.constants?.WANT_TYPES?.minigame);
    App?.sendAnalytics?.('minigame_mimic');

    const opponentPetDef = new PetDefinition({
        name: 'park_game_npc',
        sprite: 'resources/img/character/chara_175b.png',
    });

    const opponentPet = new Pet(opponentPetDef, { x: '70%' });

    let totalRounds = 3, playedRounds = 0, roundsWon = 0;

    const reset = async () => {
        if (playedRounds >= totalRounds) {
            opponentPet.removeObject();
            App?.setScene?.(App?.scene?.arcade_game01);
            const moneyWon = roundsWon * 30;
            if (roundsWon === totalRounds) {
                App?.definitions?.achievements?.perfect_minigame_mimic_win_x_times?.advance?.();
            }
            const { task_winMoneyFromArcade } = await import('./utils.js');
            task_winMoneyFromArcade({
                amount: moneyWon,
                happiness: roundsWon * 15,
                hasWon: roundsWon !== 0,
            });
            return;
        }

        opponentPet.stopMove();
        opponentPet.triggerScriptedState('idle', App?.INF, null, true);
        opponentPet.x = '70%';
        opponentPet.inverted = true;

        App.pet.x = '30%';
        App.pet.inverted = false;
        App?.pet?.stopMove?.();
        App?.pet?.triggerScriptedState?.('idle', App?.INF, null, true);

        setTimeout(() => {
            const screen = App?.displayEmpty?.();
            const imgPath = 'resources/img/ui/';
            screen.innerHTML = `
            <div class="flex-container flex-dir-col height-100p" style="background: var(--background-c)">
                <div class="solid-surface-stylized inner-padding b-radius-10 relative">
                    <div class="surface-stylized" style="padding: 0px 10px;position: absolute;top: -20px;left: 0px;">
                        ${playedRounds + 1}/${totalRounds}
                    </div>
                    Which direction will your opponent turn?
                </div>
                <div class="mimic-game__btn-container">
                    <button id="left" class="generic-btn stylized"> <img src="${imgPath}facing_left.png"></img> </button>
                    <button id="center" class="generic-btn stylized"> <img src="${imgPath}facing_center.png"></img> </button>
                    <button id="right" class="generic-btn stylized"> <img src="${imgPath}facing_right.png"></img> </button>
                </div>
            </div>
            `;
            ['left', 'center', 'right'].forEach((dir) => {
                const btn = screen.querySelector(`#${dir}`);
                btn.onclick = () => {
                    setPredictedDirection(dir);
                    screen.close();
                };
            });
        }, 800);
    };

    reset();

    const deriveStateFromDirection = (dir) => {
        switch (dir) {
            case 'center': return { state: 'idle', inverted: false };
            case 'right': return { state: 'idle_side', inverted: true };
            case 'left': return { state: 'idle_side', inverted: false };
        }
    };

    const setPredictedDirection = (dir) => {
        const randomDir = randomFromArray(['left', 'center', 'right']);
        setTimeout(() => {
            const opponentState = deriveStateFromDirection(randomDir);
            opponentPet.setState(opponentState.state);
            opponentPet.inverted = opponentState.inverted;

            const playerState = deriveStateFromDirection(dir);
            App?.pet?.setState?.(playerState.state);
            App.pet.inverted = playerState.inverted;

            App?.playSound?.('resources/sounds/task_complete.ogg', true);

            setTimeout(() => {
                playedRounds++;
                if (randomDir === dir) {
                    App?.pet?.setState?.('cheering');
                    opponentPet.setState('angry');
                    roundsWon++;
                } else {
                    App?.pet?.setState?.('angry');
                    opponentPet.setState('cheering');
                }
                setTimeout(reset, 1000);
            }, 1500);
        }, 1000);
    };

    return false;
}

export default {
    flagsGame,
    dogWashingGame,
    barTimingGame,
    fallingStuffGame,
    plantMatchingGame,
    opponentMimicGame,
};
