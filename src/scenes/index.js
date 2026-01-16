/**
 * TamaGROK - Scenes Index
 * Central re-export for all scene modules
 * 
 * This file provides a unified entry point for all game scenes
 */

// Core Scene class
export { Scene } from './Scene.js';

// Home scenes
export {
    homeScene,
    kitchenScene,
    bathroomScene,
    parentsHomeScene,
} from './home.js';

// Outside scenes
export {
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
} from './outside.js';

// Facility scenes
export {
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
} from './facilities.js';

// Underworld scenes
export {
    devilTownExteriorScene,
    devilTownGatheringScene,
    angelTownRoomScene,
} from './underworld.js';

/**
 * All scenes in a single object for easy access
 * Maps to the original App.scene pattern
 */
export const scenes = {
    // Home
    home: null,
    kitchen: null,
    bathroom: null,
    parentsHome: null,

    // Outside
    park: null,
    mallWalkway: null,
    walkway: null,
    market: null,
    hospitalExterior: null,
    garden: null,
    garden_inner: null,
    beach: null,
    skate_park: null,
    graveyard: null,
    stand: null,
    full_grass: null,
    forest: null,
    emptyOutside: null,
    genericOutside: null,
    seaVacation: null,

    // Facilities
    office: null,
    wedding: null,
    arcade: null,
    arcade_game01: null,
    hospitalInterior: null,
    online_hub: null,
    fortune_teller: null,
    classroom: null,
    music_classroom: null,
    battle: null,
    reviverDen: null,
    mallInterior: null,
    animalBathroom: null,
    homeworld_getaways: null,
    restaurant: null,

    // Underworld
    devil_town_exterior: null,
    devil_town_gathering: null,
    angel_town_room: null,
};

/**
 * Initialize all scene references
 * Call this after importing all scene modules
 */
export async function initializeScenes() {
    const [homeModule, outsideModule, facilitiesModule, underworldModule] = await Promise.all([
        import('./home.js'),
        import('./outside.js'),
        import('./facilities.js'),
        import('./underworld.js'),
    ]);

    // Home
    scenes.home = homeModule.homeScene;
    scenes.kitchen = homeModule.kitchenScene;
    scenes.bathroom = homeModule.bathroomScene;
    scenes.parentsHome = homeModule.parentsHomeScene;

    // Outside
    scenes.park = outsideModule.parkScene;
    scenes.mallWalkway = outsideModule.mallWalkwayScene;
    scenes.walkway = outsideModule.walkwayScene;
    scenes.market = outsideModule.marketScene;
    scenes.hospitalExterior = outsideModule.hospitalExteriorScene;
    scenes.garden = outsideModule.gardenScene;
    scenes.garden_inner = outsideModule.gardenInnerScene;
    scenes.beach = outsideModule.beachScene;
    scenes.skate_park = outsideModule.skateParkScene;
    scenes.graveyard = outsideModule.graveyardScene;
    scenes.stand = outsideModule.standScene;
    scenes.full_grass = outsideModule.fullGrassScene;
    scenes.forest = outsideModule.forestScene;
    scenes.emptyOutside = outsideModule.emptyOutsideScene;
    scenes.genericOutside = outsideModule.genericOutsideScene;
    scenes.seaVacation = outsideModule.seaVacationScene;

    // Facilities
    scenes.office = facilitiesModule.officeScene;
    scenes.wedding = facilitiesModule.weddingScene;
    scenes.arcade = facilitiesModule.arcadeScene;
    scenes.arcade_game01 = facilitiesModule.arcadeGame01Scene;
    scenes.hospitalInterior = facilitiesModule.hospitalInteriorScene;
    scenes.online_hub = facilitiesModule.onlineHubScene;
    scenes.fortune_teller = facilitiesModule.fortuneTellerScene;
    scenes.classroom = facilitiesModule.classroomScene;
    scenes.music_classroom = facilitiesModule.musicClassroomScene;
    scenes.battle = facilitiesModule.battleScene;
    scenes.reviverDen = facilitiesModule.reviverDenScene;
    scenes.mallInterior = facilitiesModule.mallInteriorScene;
    scenes.animalBathroom = facilitiesModule.animalBathroomScene;
    scenes.homeworld_getaways = facilitiesModule.homeworldGetawaysScene;
    scenes.restaurant = facilitiesModule.restaurantScene;

    // Underworld
    scenes.devil_town_exterior = underworldModule.devilTownExteriorScene;
    scenes.devil_town_gathering = underworldModule.devilTownGatheringScene;
    scenes.angel_town_room = underworldModule.angelTownRoomScene;

    return scenes;
}

export default scenes;
