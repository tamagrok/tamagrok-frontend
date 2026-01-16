/**
 * TamaGROK - Facility Scenes
 * Buildings and facilities: arcade, hospital, school, mall, office, restaurant
 * 
 * Dependencies: Scene, Object2d (global), Pet (global), PetDefinition (global)
 */

import { Scene } from './Scene.js';

/**
 * Office - work location
 */
export const officeScene = new Scene({
    image: 'resources/img/background/house/office_01.png',
});

/**
 * Wedding venue
 */
export const weddingScene = new Scene({
    petX: '50%',
    petY: '100%',
    image: 'resources/img/background/house/wedding_01.png',
    noShadows: true,
});

/**
 * Arcade - game room
 */
export const arcadeScene = new Scene({
    image: 'resources/img/background/house/arcade_01.png',
});

/**
 * Arcade game screen
 */
export const arcadeGame01Scene = new Scene({
    image: 'resources/img/background/house/arcade_02.png',
});

/**
 * Hospital interior - clinic visit
 */
export const hospitalInteriorScene = new Scene({
    image: 'resources/img/background/house/clinic_01.png',
    onLoad: function () {
        const Object2d = globalThis.Object2d;
        const App = globalThis.App;

        this.drSprite = new Object2d({
            image: App?.preloadedResources?.['resources/img/misc/dr_sprite.png'],
            x: '80%',
            y: '77%',
            inverted: true,
        });
    },
    onUnload: function () {
        this.drSprite?.removeObject?.();
    }
});

/**
 * Online hub - multiplayer area
 */
export const onlineHubScene = new Scene({
    noShadows: true,
    image: 'resources/img/background/house/online_hub_01.png',
    onLoad: function () {
        const Object2d = globalThis.Object2d;
        const App = globalThis.App;

        this.lightRays = new Object2d({
            img: 'resources/img/misc/light_rays_02.png',
            opacity: 0.6, x: '50%', y: '50%', composite: 'overlay',
            onDraw: (me) => {
                me.rotation -= 0.005 * (App?.deltaTime || 16);
            }
        });

        this.platform = new Object2d({
            img: 'resources/img/misc/online_hub_01_front.png',
            x: 0, y: 0,
        });
    },
    onUnload: function () {
        this.platform?.removeObject?.();
        this.lightRays?.removeObject?.();
    }
});

/**
 * Fortune teller room
 */
export const fortuneTellerScene = new Scene({
    image: 'resources/img/background/house/fortune_teller_01.png',
    onLoad: function () {
        const Pet = globalThis.Pet;
        const PetDefinition = globalThis.PetDefinition;
        const Object2d = globalThis.Object2d;
        const App = globalThis.App;

        const npcDef = new PetDefinition({
            sprite: 'resources/img/character/chara_362b.png',
            accessories: ['witch hat'],
        });

        this.fortuneTellerNpc = new Pet(npcDef);
        this.fortuneTellerNpc.stopMove();
        this.fortuneTellerNpc.x = '80%';
        this.fortuneTellerNpc.triggerScriptedState('idle', App?.INF || 999999999, false, true);

        this.underlay = new Object2d({
            img: 'resources/img/background/house/fortune_teller_01_underlay.png',
            z: (App?.constants?.BACKGROUND_Z || 1) - 1, x: 0, y: 0,
        });
    },
    onUnload: function () {
        this.fortuneTellerNpc?.removeObject?.();
        this.underlay?.removeObject?.();
    }
});

/**
 * Classroom - school
 */
export const classroomScene = new Scene({
    image: 'resources/img/background/house/classroom_01.png',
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
 * Music classroom - school music lesson
 */
export const musicClassroomScene = new Scene({
    image: 'resources/img/background/house/music_classroom_01.png',
});

/**
 * Battle arena
 */
export const battleScene = new Scene({
    image: 'resources/img/background/house/battle_01.png',
    noShadows: true,
});

/**
 * Reviver den - for reviving dead pets
 */
export const reviverDenScene = new Scene({
    image: 'resources/img/background/house/reviver_01.png',
    noShadows: true,
});

/**
 * Mall interior
 */
export const mallInteriorScene = new Scene({
    image: 'resources/img/background/house/mall_interior_01.png'
});

/**
 * Animal bathroom - pet grooming minigame
 */
export const animalBathroomScene = new Scene({
    image: 'resources/img/background/house/animal_bathroom_01.png'
});

/**
 * Homeworld getaways
 */
export const homeworldGetawaysScene = new Scene({
    image: 'resources/img/background/house/homeworld_getaways_01.png',
    noShadows: true,
});

/**
 * Restaurant
 */
export const restaurantScene = new Scene({
    image: 'resources/img/background/house/restaurant_01.png',
    noShadows: true,
});

export default {
    officeScene,
    weddingScene,
    arcadeScene,
    arcadeGame01Scene,
    hospitalInteriorScene,
    onlineHubScene,
    fortuneTellerScene,
    classroomScene,
    musicClassroomScene,
    battleScene,
    reviverDenScene,
    mallInteriorScene,
    animalBathroomScene,
    homeworldGetawaysScene,
    restaurantScene,
};
