/**
 * TamaGROK - Outside Scenes
 * Outdoor locations: park, garden, walkway, market, etc.
 * 
 * Dependencies: Scene, Object2d (global), App (global)
 */

import { Scene } from './Scene.js';

/**
 * Park - outdoor recreation area
 */
export const parkScene = new Scene({
    image: 'resources/img/background/outside/park_02.png',
});

/**
 * Mall walkway - shopping area exterior
 */
export const mallWalkwayScene = new Scene({
    image: 'resources/img/background/outside/mall_walkway.png'
});

/**
 * Generic walkway
 */
export const walkwayScene = new Scene({
    image: 'resources/img/background/outside/walkway_01.png',
});

/**
 * Market - food shopping area
 */
export const marketScene = new Scene({
    image: 'resources/img/background/outside/market_01.png',
});

/**
 * Hospital exterior
 */
export const hospitalExteriorScene = new Scene({
    image: 'resources/img/background/outside/hospital_01.png',
});

/**
 * Garden - outdoor animal area
 */
export const gardenScene = new Scene({
    image: 'resources/img/background/outside/garden_01.png',
    petY: '95%',
    shadowOffset: -5,
    onLoad: function (args) {
        const App = globalThis.App;
        const Object2d = globalThis.Object2d;

        App.pet.staticShadow = false;

        if (!args?.noPetBowl) {
            App.temp.petBowlObject = new Object2d({
                img: 'resources/img/misc/pet_bowl_01.png',
                x: '20%',
                y: '67%',
                width: 22, height: 22,
                onLateDraw: (me) => {
                    App?.pet?.setLocalZBasedOnSelf?.(me);
                }
            });

            if (App?.animals?.treat) {
                App.temp.animalTreatObject = new Object2d({
                    img: App?.constants?.FOOD_SPRITESHEET,
                    spritesheet: {
                        ...App?.constants?.FOOD_SPRITESHEET_DIMENSIONS,
                        cellNumber: App.animals.treat + App.animals.treatBiteCount,
                    },
                    x: App.temp.petBowlObject.x,
                    y: '63%',
                    onLateDraw: (me) => {
                        me.z = App.temp.petBowlObject.z;
                        me.localZ = App.temp.petBowlObject.localZ + 0.001;
                    }
                });
            }
        }

        App?.handleAnimalsSpawn?.(true);
    },
    onUnload: function () {
        const App = globalThis.App;

        App.pet.staticShadow = true;
        App?.temp?.petBowlObject?.removeObject?.();
        App?.temp?.animalTreatObject?.removeObject?.();
        App?.handleAnimalsSpawn?.(false);
    }
});

/**
 * Inner garden - plant growing area
 */
export const gardenInnerScene = new Scene({
    image: 'resources/img/background/outside/garden_inner_01.png',
    petY: '55%',
    animalMinY: 55,
    shadowOffset: -5,
    onLoad: function () {
        const App = globalThis.App;

        App?.handleGardenPlantsSpawn?.(true);
        App?.handleAnimalsSpawn?.(true);
        App.pet.staticShadow = true;
    },
    onUnload: function () {
        const App = globalThis.App;

        App?.handleGardenPlantsSpawn?.(false);
        App?.handleAnimalsSpawn?.(false);
        App.pet.staticShadow = false;
    }
});

/**
 * Beach - vacation area
 */
export const beachScene = new Scene({
    image: 'resources/img/background/house/beach_01.png',
});

/**
 * Skate park
 */
export const skateParkScene = new Scene({
    image: 'resources/img/background/outside/skatepark_01.png',
});

/**
 * Graveyard - for ghost pets
 */
export const graveyardScene = new Scene({
    image: 'resources/img/background/outside/graveyard_01.png',
    noShadows: true,
});

/**
 * Stand - work booth
 */
export const standScene = new Scene({
    image: 'resources/img/background/outside/stand_01.png',
});

/**
 * Full grass - minigame area
 */
export const fullGrassScene = new Scene({
    image: 'resources/img/background/outside/full_grass_01.png',
});

/**
 * Forest
 */
export const forestScene = new Scene({
    image: 'resources/img/background/outside/transparent.png',
    petY: '94%',
    onLoad: function () { },
    onUnload: function () { }
});

/**
 * Empty outside - transparent
 */
export const emptyOutsideScene = new Scene({
    image: 'resources/img/background/outside/transparent.png',
});

/**
 * Generic outside - activities base
 */
export const genericOutsideScene = new Scene({
    image: 'resources/img/background/outside/activities_base_01.png'
});

/**
 * Sea vacation
 */
export const seaVacationScene = new Scene({
    image: 'resources/img/background/outside/vacation_sea_l_01.png',
    onLoad: function () {
        const Object2d = globalThis.Object2d;
        const App = globalThis.App;

        this.seaCreatureObject = new Object2d({
            img: 'resources/img/background/outside/vacation_sea_l_02.png',
            x: 0, y: 15, z: 7, bobFloat: 0,
            onDraw: (me) => {
                Object2d.animations.bob(me, 0.001, 0.04);
            }
        });

        this.boatObject = new Object2d({
            img: 'resources/img/background/outside/vacation_sea_l_03.png',
            x: 0, y: 0, z: 6, bobFloat: 1
        });

        this.overlay = new Object2d({
            img: 'resources/img/misc/picture_overlay_01.png',
            x: 0, y: 0, z: 1000
        });
    },
    onUnload: function () {
        this.seaCreatureObject?.removeObject?.();
        this.boatObject?.removeObject?.();
        this.overlay?.removeObject?.();
    }
});

export default {
    parkScene,
    mallWalkwayScene,
    walkwayScene,
    marketScene,
    hospitalExteriorScene,
    gardenScene,
    gardenInnerScene,
    beachScene,
    skateParkScene,
    graveyardScene,
    standScene,
    fullGrassScene,
    forestScene,
    emptyOutsideScene,
    genericOutsideScene,
    seaVacationScene,
};
