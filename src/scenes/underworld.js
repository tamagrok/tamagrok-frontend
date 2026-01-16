/**
 * TamaGROK - Underworld Scenes
 * Ghost/angel/demon locations for dead pets
 * 
 * Dependencies: Scene, App (global)
 */

import { Scene } from './Scene.js';

/**
 * Devil town exterior - underworld entrance
 */
export const devilTownExteriorScene = new Scene({
    image: 'resources/img/background/house/devil_town_01.png',
    noShadows: true,
    onLoad: function () {
        const App = globalThis.App;
        App?.pet?.showOutline?.();
    },
    onUnload: function () {
        const App = globalThis.App;
        App?.pet?.hideOutline?.();
    }
});

/**
 * Devil town gathering - underworld social area
 */
export const devilTownGatheringScene = new Scene({
    image: 'resources/img/background/house/devil_town_02.png',
    noShadows: true,
    onLoad: function () {
        const App = globalThis.App;
        App?.pet?.showOutline?.();
    },
    onUnload: function () {
        const App = globalThis.App;
        App?.pet?.hideOutline?.();
    }
});

/**
 * Angel town room - heaven area
 */
export const angelTownRoomScene = new Scene({
    image: 'resources/img/background/house/angel_town_01.png',
    noShadows: true,
});

export default {
    devilTownExteriorScene,
    devilTownGatheringScene,
    angelTownRoomScene,
};
