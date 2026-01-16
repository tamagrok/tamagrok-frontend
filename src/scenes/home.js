/**
 * TamaGROK - Home Scenes
 * Main house scenes: home, kitchen, bathroom
 * 
 * Dependencies: Scene, Object2d (global), App (global)
 */

import { Scene } from './Scene.js';
import { random } from '../utils/random.js';

/**
 * Main home room - the pet's primary living space
 */
export const homeScene = new Scene({
    image: 'resources/img/background/house/02.png',
    petX: '50%',
    petY: '100%',
    onLoad: function () {
        const App = globalThis.App;
        const Object2d = globalThis.Object2d;

        App?.drawer?.selectObjects?.('poop')?.forEach(p => p.absHidden = false);
        App.pet.staticShadow = false;

        if (App?.pet?.sicknessOverlay) {
            App.pet.sicknessOverlay.absHidden = false;
        }

        if (random(0, 10) == 0) {
            App?.pet?.showCurrentWant?.();
        }

        if (App?.isDuringChristmas?.()) {
            this.christmasTree = new Object2d({
                img: 'resources/img/misc/xmas_tree_01.png',
                x: 60, y: 12, z: App?.constants?.CHRISTMAS_TREE_Z || 3,
            });
        }

        App?.handleFurnitureSpawn?.();
        App?.handleAnimalsSpawn?.(true);
    },
    onUnload: function () {
        const App = globalThis.App;

        App?.drawer?.selectObjects?.('poop')?.forEach(p => p.absHidden = true);
        App.pet.staticShadow = true;

        if (App?.pet?.sicknessOverlay) {
            App.pet.sicknessOverlay.absHidden = true;
        }

        this.christmasTree?.removeObject?.();
        App?.handleFurnitureSpawn?.(null, true);
        App?.handleAnimalsSpawn?.(false);
    }
});

/**
 * Kitchen - for cooking and eating
 */
export const kitchenScene = new Scene({
    image: 'resources/img/background/house/kitchen_03.png',
    foodsX: '50%',
    foodsY: 44,
    petX: '75%',
    petY: '81%',
    noShadows: true,
    onLoad: function () {
        const App = globalThis.App;
        App.pet.staticShadow = false;
    },
    onUnload: function () {
        const App = globalThis.App;
        App.pet.staticShadow = true;
    }
});

/**
 * Bathroom - for bathing and toilet
 */
export const bathroomScene = new Scene({
    image: 'resources/img/background/house/bathroom_01.png',
});

/**
 * Parents' home - for visiting parents
 */
export const parentsHomeScene = new Scene({
    image: 'resources/img/background/house/parents_house_01.png',
    onLoad: function () {
        const App = globalThis.App;
        const Pet = globalThis.Pet;
        const { randomFromArray } = globalThis;

        const parentDefs = App?.petDefinition?.getParents?.() || [];
        if (parentDefs.length > 0) {
            this.parent = new Pet(randomFromArray(parentDefs), {
                y: 65,
                z: 4
            });
        }
    },
    onUnload: function () {
        this.parent?.removeObject?.();
    }
});

export default {
    homeScene,
    kitchenScene,
    bathroomScene,
    parentsHomeScene,
};
