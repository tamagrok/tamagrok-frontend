/**
 * TamaGROK - School Activities
 * School minigames and activities: expression, endurance, card shuffle
 * 
 * Dependencies: App (global), Pet, PetDefinition, Object2d, UI
 */

import { random } from '../utils/random.js';
import { randomFromArray, shuffleArray } from '../utils/array.js';
import { clamp } from '../utils/math.js';

/**
 * Expression/Simon Says Game - repeat the color sequence
 */
export async function school_ExpressionGame({ onEndFn, maxRounds = 3 } = {}) {
    const App = globalThis.App;
    const UI = globalThis.UI;
    const { task_winSkillPointFromSchool } = await import('./utils.js');

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.music_classroom);
    App?.pet?.stopMove?.();
    App?.pet?.triggerScriptedState?.('idle', App?.INF, 0, true);
    App?.sendAnalytics?.('school_minigame_expression');
    App?.toggleGameplayControls?.(false);

    App.pet.x = '50%';
    App.pet.y = '36%';

    const screen = UI.empty();
    document.querySelector('.screen-wrapper').appendChild(screen);
    screen.innerHTML = `
    <div class="flex flex-dir-col justify-between height-100p width-full" style="position: absolute; top: 0; left: 0;">
        <div class="mini-game-ui flex align-center justify-between">
            <div class="flex align-center">
                <i style="margin-right: 4px;" class="fa-solid fa-stopwatch icon"></i>
                <div id="round"><span class="opacity-half">${0}</span></div>
            </div>
            <div class="flex align-center">
                <i style="margin-right: 4px;" class="fa-solid fa-star icon"></i>
                <div id="score">${0}</div>
            </div>
        </div>
        <div class="simon-says pointer-events-none">
            <div id="green" class="simon-says-button"></div>
            <div id="red" class="simon-says-button"></div>
            <div id="yellow" class="simon-says-button"></div>
            <div id="blue" class="simon-says-button"></div>
            <div class="simon-says-indicator"></div>
        </div>
    </div>
    `;

    let playerInputBuffer = [];
    let round = 0, wonRounds = 0;

    const container = screen.querySelector('.simon-says');
    const buttons = screen.querySelectorAll('#green, #red, #yellow, #blue');
    const [green, red, yellow, blue] = buttons;

    buttons.forEach((button, index) => {
        button.playSound = () => App?.playSound?.(`resources/sounds/note_${index + 1}.mp3`, true);
        button.onclick = () => {
            setTimeout(() => button.playSound());
            playerInputBuffer.push(button);
        };
    });

    const updateUI = () => {
        screen.querySelector('#round').textContent = `(${Math.max(round, 1)}/${maxRounds})`;
        screen.querySelector('#score').textContent = wonRounds;
    };
    updateUI();

    const endFn = () => {
        screen.remove();
        App.pet.y = '100%';
        onEndFn?.(wonRounds);
        App?.toggleGameplayControls?.(true);
        task_winSkillPointFromSchool({
            amount: wonRounds,
            hasWon: wonRounds >= 2,
            icon: App?.getIcon?.('special:expression'),
        });
    };

    const initSequence = async (turns = 3) => {
        round++;
        updateUI();
        container.classList.add('pointer-events-none');
        const sequence = new Array(turns).fill(null).map(() => randomFromArray([...buttons]));
        playerInputBuffer = [];

        for (let button of sequence) {
            button.classList.add('active');
            button.playSound();
            await App?.wait?.(500);
            button.classList.remove('active');
            await App?.wait?.(500);
        }

        container.classList.remove('pointer-events-none');
        const hasWon = await new Promise(resolve => {
            const interval = setInterval(() => {
                if (!playerInputBuffer.length) return;
                const playerInputLastIndex = playerInputBuffer.length - 1;
                if (playerInputBuffer.at(playerInputLastIndex) !== sequence.at(playerInputLastIndex)) {
                    resolve(false);
                    clearInterval(interval);
                } else if (playerInputBuffer.length === sequence.length) {
                    resolve(true);
                    clearInterval(interval);
                }
            }, 16);
        });

        container.classList.add('pointer-events-none');
        if (hasWon) {
            container.classList.add('win');
            wonRounds++;
            updateUI();
        } else {
            container.classList.add('lose');
        }

        setTimeout(() => {
            if (round < maxRounds) {
                container.classList.remove('win');
                container.classList.remove('lose');
            }
            setTimeout(() => {
                if (round < maxRounds) initSequence(turns + 1);
                else endFn();
            }, 1000);
        }, 1000);
    };

    setTimeout(() => initSequence(), 1000);
}

/**
 * Endurance Game - jump rope timing
 */
export async function school_EnduranceGame({ onEndFn } = {}) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const UI = globalThis.UI;
    const { task_winSkillPointFromSchool } = await import('./utils.js');

    App?.closeAllDisplays?.();
    App?.setScene?.(App?.scene?.classroom);
    App?.pet?.stopMove?.();
    App.pet.x = '50%';
    App.pet.y = '100%';
    App?.pet?.triggerScriptedState?.('idle', App?.INF, 0, true);
    App?.sendAnalytics?.('school_minigame_endurance');

    let jumpingRope;
    let currentScore = 0, canScore = false, timeLeft = 12, firstJump = false;

    const screen = UI.empty();
    document.querySelector('.screen-wrapper').appendChild(screen);
    screen.innerHTML = `
    <div class="width-full pointer-events-none" style="position: absolute; bottom: 0; left: 0;">
        <div class="mini-game-ui flex align-center justify-between">
            <div class="flex align-center">
                <i style="margin-right: 4px;" class="fa-solid fa-stopwatch icon"></i>
                <div id="time-left"><span class="opacity-half">${timeLeft}</span></div>
            </div>
            <div class="flex align-center">
                <div id="score">${currentScore}</div>
            </div>
        </div>
    </div>
    `;

    const checkProgress = (isScoring) => {
        if (isScoring) {
            firstJump = true;
            if (canScore) {
                currentScore++;
                setTimeout(() => App?.playSound?.('resources/sounds/ui_click_03.ogg', true));
                updateUI();
            }
        }
        if (timeLeft <= 0) {
            App?.toggleGameplayControls?.(false);
            jumpingRope?.removeObject?.();
            screen.remove();
            App?.pet?.stopScriptedState?.();
            App.pet.y = '100%';
            const points = clamp(Math.floor(currentScore / 3), 0, 3);
            onEndFn?.(points);
            task_winSkillPointFromSchool({
                amount: points,
                hasWon: points > 1,
                icon: App?.getIcon?.('special:endurance'),
            });
        }
    };

    jumpingRope = new Object2d({
        img: 'resources/img/misc/jumping_rope_01.png',
        x: 0, y: 0, z: (App?.pet?.z || 5) + 0.1,
        spritesheet: {
            cellSize: App?.drawer?.bounds?.width || 128,
            cellNumber: 1,
            rows: 1,
            columns: 4
        },
        onDraw: (me) => {
            const speed = 150;
            const previousAnimFrame = me.spritesheet.cellNumber;
            Object2d.animations.cycleThroughFrames(me, speed, true);
            const currentAnimFrame = me.spritesheet.cellNumber;

            if (currentAnimFrame === 1) {
                me.z = (App?.constants?.ACTIVE_PET_Z || 5) + 0.1;
            } else if (currentAnimFrame >= me.spritesheet.rows * me.spritesheet.columns) {
                me.z = (App?.constants?.ACTIVE_PET_Z || 5) - 0.1;
            }

            if (previousAnimFrame !== currentAnimFrame && currentAnimFrame === 3 && me.z > (App?.pet?.z || 5)) {
                App?.pet?.setState?.('jumping');
                App.pet.filter = 'brightness(1.35)';
                canScore = true;
                setTimeout(() => {
                    App.pet.filter = '';
                    canScore = false;
                    if (!jumpingRope || jumpingRope.isRemoved) return;
                    App?.pet?.setState?.('idle');
                }, speed);
            }
        }
    });

    const updateUI = () => {
        screen.querySelector('#time-left').textContent = timeLeft;
        screen.querySelector('#score').textContent = currentScore;
    };

    const timerFn = setInterval(() => {
        if (!firstJump) return;
        timeLeft -= 1;
        if (timeLeft <= 0) {
            clearInterval(timerFn);
            checkProgress();
        }
        updateUI();
    }, 1000);

    App.pet.isJumping = false;
    App?.toggleGameplayControls?.(false, () => {
        App?.pet?.jump?.(0.28, false, () => {
            App?.pet?.triggerScriptedState?.('idle', App?.INF, 0, true);
            App.pet.z = App?.constants?.ACTIVE_PET_Z || 5;
        });
        App.pet.z = (App?.constants?.ACTIVE_PET_Z || 5) + 0.2;
        checkProgress(true);
    });
}

/**
 * Card Shuffle Game - find the target cards after shuffle
 */
export async function school_CardShuffleGame({
    activeCards = 2,
    maxCards = 12,
    onEndFn,
    swapDelay = 400,
    maxSwaps,
    maxAttempts = 4,
    skillIcon,
} = {}) {
    const App = globalThis.App;
    const UI = globalThis.UI;
    const { task_winSkillPointFromSchool } = await import('./utils.js');

    App?.sendAnalytics?.('school_minigame_shuffle');
    App?.pet?.triggerScriptedState?.('idle', App?.INF, null, true);

    const screen = App?.displayEmpty?.();
    screen.innerHTML = `
    <div class="height-100p school-logic-container">
        <div class="mini-game-ui flex hidden">
            <span id="counter">0</span>
            <span>/${maxAttempts}</span>
        </div>
        <div class="cards-container"></div>
    </div>
    `;

    const cardsContainer = screen.querySelector('.cards-container');
    const miniGameUI = screen.querySelector('.mini-game-ui');
    const counter = screen.querySelector('.mini-game-ui #counter');

    let cards;
    let totalTurnedCards = 0, correctCards = 0;

    const handleCardSelect = (card) => {
        if (!card.classList.contains('turning')) return;
        totalTurnedCards++;
        card.classList.remove('turning');
        if (card.isTarget) correctCards++;

        App?.playSound?.(card.isTarget ? 'resources/sounds/ui_click_03.ogg' : 'resources/sounds/ui_click_01.ogg', true);

        const animationDelay = 350;
        counter.textContent = totalTurnedCards;

        cardsContainer.classList.add('disabled');
        setTimeout(() => cardsContainer.classList.remove('disabled'), animationDelay);

        setTimeout(() => {
            if (correctCards === activeCards) {
                screen.close();
                onEndFn?.(3);
                task_winSkillPointFromSchool({
                    amount: 3,
                    hasWon: true,
                    icon: App?.getIcon?.(skillIcon),
                });
            } else if (totalTurnedCards >= maxAttempts) {
                miniGameUI.classList.add('hidden');
                cardsContainer.classList.add('disabled');
                cards.forEach(card => card.classList.remove('turning'));
                setTimeout(() => {
                    screen.close();
                    onEndFn?.(0);
                    task_winSkillPointFromSchool({
                        amount: 0,
                        hasWon: false,
                        icon: App?.getIcon?.(skillIcon),
                    });
                }, 2000);
            }
        }, animationDelay);
    };

    let swappedIndex = 2;
    const swapCards = (a, b) => {
        const aLeft = a.style.left;
        const aTop = a.style.top;
        const bLeft = b.style.left;
        const bTop = b.style.top;

        a.style.left = bLeft;
        a.style.top = bTop;
        b.style.left = aLeft;
        b.style.top = aTop;

        a.style.zIndex = swappedIndex;
        b.style.zIndex = ++swappedIndex;

        App?.playSound?.('resources/sounds/ui_click_04.ogg', true);
    };

    const generateCards = (activeAmount, maxAmount) => {
        const randomPositions = new Array(maxAmount)
            .fill(null)
            .map((_, i) => ({ index: i, weight: Math.random() }))
            .sort((a, b) => a.weight - b.weight)
            .map(item => item.index)
            .slice(0, activeAmount);

        const cards = [];
        for (let i = 0; i < maxAmount; i++) {
            const isTarget = randomPositions.includes(i);
            const card = UI.ce({
                componentType: 'div',
                className: 'card flex flex-center disabled',
                parent: cardsContainer,
                innerHTML: isTarget ? App?.getIcon?.('star', true) : `<span class="opacity-third">${App?.getIcon?.('poop', true)}</span>`,
                isTarget,
                onclick: () => handleCardSelect(card)
            });
            const maxCols = 4;
            const gap = 10;
            const col = i % maxCols;
            const row = Math.floor(i / maxCols);
            card.style.position = 'absolute';
            card.style.top = `${-100 * (col + 1)}px`;
            setTimeout(() => card.style.top = `${6 + row * (card.clientHeight + gap)}px`);
            card.style.left = `${8 + col * (card.clientWidth + gap)}px`;
            cards.push(card);
        }
        return cards;
    };

    cards = generateCards(activeCards, maxCards);
    await App?.wait?.(3000);

    for (let i = 0; i < cards.length; i++) {
        await App?.wait?.(150);
        cards.at(i).classList.add('turning');
    }
    await App?.wait?.(1000);

    // swapping
    const scrambledCards = shuffleArray([
        ...shuffleArray(cards).slice(0, maxSwaps ?? cards.length / 1.5),
        cards.find(c => c.isTarget)
    ]);

    for (let i = 0; i < scrambledCards.length; i++) {
        const card = scrambledCards.at(i);
        let target;
        while (true) {
            target = randomFromArray(scrambledCards);
            if (target !== card) break;
        }
        await App?.wait?.(swapDelay);
        swapCards(card, target);
    }

    await App?.wait?.(500);
    cards.forEach(card => card.classList.remove('disabled'));
    miniGameUI.classList.remove('hidden');
}

export default {
    school_ExpressionGame,
    school_EnduranceGame,
    school_CardShuffleGame,
};
