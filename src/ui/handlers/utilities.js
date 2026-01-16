/**
 * Utilities Handlers
 * 
 * Utility handlers for general game actions.
 * Shell controls, clipboard, sleep, cleaning.
 * 
 * @module ui/handlers/utilities
 */

import { random } from '../../utils/random.js';

/**
 * copyToClipboard - Copy content to clipboard
 * @param {string} content - Content to copy
 */
export function copyToClipboard(content) {
    const App = globalThis.App;
    navigator.clipboard.writeText(content);
    App.displayPopup('Copied!');
}

/**
 * shell_button - Shell button handler
 * Returns home or opens main menu
 */
export function shell_button() {
    const App = globalThis.App;

    if (App.disableGameplayControls && App.gameplayControlsOverwrite) {
        if (!App.haveAnyDisplays()) {
            App.gameplayControlsOverwrite();
            App.vibrate();
        }
        return;
    }

    if (App.disableGameplayControls) return;

    let disallow = false;
    [...document.querySelectorAll('.display')].forEach(display => {
        if (!display.closest('.cloneables')) {
            if (display.classList.contains('popup')) disallow = true;
            if (display.classList.contains('confirm')) disallow = true;
            if (display.classList.contains('prompt')) disallow = true;
        }
    });

    if (disallow) return;

    App.setScene(App.scene.home);
    if (App.haveAnyDisplays()) App.closeAllDisplays();
    else App.handlers.open_main_menu();
    App.vibrate();
}

/**
 * sleep - Handler to make the pet sleep
 */
export function sleep() {
    const App = globalThis.App;
    App.pet.sleep();
    App.save();
}

/**
 * clean - Room cleaning handler
 * Mop animation dragging pet and poops
 */
export function clean() {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const Missions = globalThis.Missions;

    App.pet.stopMove();
    App.pet.triggerScriptedState('idle', App.INF, false, true);
    App.pet.x = 20;
    App.pet.y = App.scene.home.petY;
    App.toggleGameplayControls(false);
    Missions.done(Missions.TYPES.clean_room);

    const getDraggedWithMop = (object2d, size) => {
        if (object2d.x <= mop.x + mop.width) {
            object2d.x = mop.x + mop.width;
            if (!object2d._dragStart) {
                object2d._dragStart = App.time;
            }
            object2d.setState?.(
                App.time - object2d._dragStart < 500
                    ? 'shocked'
                    : App.pet.stats.has_poop_out ? 'idle' : 'mild_uncomfortable'
            );
        } else delete object2d._dragStart;
    };

    const poopObjects = App.drawer.selectObjects('poop');

    const mop = new Object2d({
        image: App.preloadedResources["resources/img/misc/cleaner.png"],
        x: -100,
        y: 0,
        z: 100,
        rotation: -90,
        width: 96, height: 96,
        onDraw: function (me) {
            Object2d.animations.flip(me);
            this.x += 1;

            getDraggedWithMop(App.pet, App.petDefinition.spritesheet.cellSize);
            poopObjects.forEach(poop => getDraggedWithMop(poop));
            App.spawnedAnimals?.forEach(animal => getDraggedWithMop(animal));

            if (this.x >= mop.width / 1.5) {
                me.hidden = true;
                App.pet.setState('idle');

                App.fadeScreen({
                    middleFn: () => {
                        App.pet.stopScriptedState();
                        App.drawer.removeObject(this);
                        App.toggleGameplayControls(true);
                        App.pet.x = '50%';
                        App.pet.playCheeringAnimationIfTrue(App.pet.stats.has_poop_out, () => { });
                        App.pet.stats.has_poop_out = false;
                        poopObjects.forEach(poop => poop.removeObject());
                        App.spawnedAnimals?.forEach(animal => animal.x = `${random(20, 80)}%`);
                    }
                });
            }
        }
    });
}

/**
 * add_active_pet_to_collection - Add pet to character collection
 * @param {string} char - Character sprite
 */
export function add_active_pet_to_collection(char) {
    const App = globalThis.App;
    const PetDefinition = globalThis.PetDefinition;

    if (!char) char = App.petDefinition?.sprite;
    if (!char) {
        console.warn('[add_active_pet_to_collection] sprite not defined, skipping');
        return;
    }
    const eventId = `${App.constants.CHAR_UNLOCK_PREFIX}_${PetDefinition.getCharCode(char)}`;
    App.addEvent(eventId);
}

// Default export
export default {
    copyToClipboard,
    shell_button,
    sleep,
    clean,
    add_active_pet_to_collection,
};
