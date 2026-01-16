/**
 * Game Module
 * Main game initialization function
 * Extracted from App.js lines 170-451
 */

import { registerLoadEvents, registerInputUpdates, initRudderStack, sendSessionEvent, loadMods } from './bootstrap.js';
import { applySettings, setShellBackground } from './settingsManager.js';
import { handleInGameEvents } from './events.js';
import { runRandomEncounters } from './encounters.js';
import { startGameLoop } from './gameLoop.js';

/**
 * init - Main game bootstrap function
 * Loads data, creates objects, initializes systems
 */
export async function init() {
    const App = globalThis.App;
    const Drawer = globalThis.Drawer;
    const Object2d = globalThis.Object2d;
    const PetDefinition = globalThis.PetDefinition;
    const Pet = globalThis.Pet;
    const Plant = globalThis.Plant;
    const AnimalDefinition = globalThis.AnimalDefinition;
    const Activities = globalThis.Activities;
    const Missions = globalThis.Missions;
    const UI = globalThis.UI;
    const moment = globalThis.moment;
    const randomFromArray = globalThis.randomFromArray;
    const getRandomName = globalThis.getRandomName;

    // Sprites e characters
    const SPRITES = globalThis.SPRITES || [];
    const PET_ELDER_CHARACTERS = globalThis.PET_ELDER_CHARACTERS || [];
    const PET_ADULT_CHARACTERS = globalThis.PET_ADULT_CHARACTERS || [];
    const PET_TEEN_CHARACTERS = globalThis.PET_TEEN_CHARACTERS || [];
    const PET_CHILD_CHARACTERS = globalThis.PET_CHILD_CHARACTERS || [];
    const PET_BABY_CHARACTERS = globalThis.PET_BABY_CHARACTERS || [];
    const NPC_CHARACTERS = globalThis.NPC_CHARACTERS || [];
    const ANIMAL_CHARACTERS = globalThis.ANIMAL_CHARACTERS || [];

    // window load events
    registerLoadEvents();

    // check for platforms
    if (location.host.indexOf('itch') !== -1) App.isOnItch = true;
    if (navigator?.userAgent == 'electron-client') App.isOnElectronClient = true;

    // init sound
    App.initSound();

    // drawer
    App.drawer = new Drawer(document.querySelector('.graphics-canvas'));
    Object2d.setDrawer(App.drawer);

    // moment settings
    moment.relativeTimeThreshold('m', 59);

    // load data
    const loadedData = await App.handleSequentiallyLoad([App.load]);
    console.log({ loadedData });

    if (!loadedData) return;

    // events history
    if (loadedData?.eventsHistory) {
        App.gameEventsHistory = loadedData.eventsHistory;
    }

    // records
    App.records = loadedData.records;

    // shell background
    setShellBackground(loadedData?.shellBackground);

    // mods
    loadMods(loadedData.mods);

    // handle settings
    if (loadedData.settings) {
        Object.assign(App.settings, loadedData.settings);
    }
    applySettings();

    // furniture
    if (loadedData.furniture)
        App.ownedFurniture = loadedData.furniture;

    // plants
    if (loadedData.plants)
        App.plants = loadedData.plants.map(p => new Plant(p));

    // animals
    if (loadedData.animals) {
        App.animals = {
            ...loadedData.animals,
            list: loadedData.animals.list.map(a => new AnimalDefinition(a))
        };
    }

    // handle preloading
    const forPreload = [
        ...SPRITES,
        ...PET_ELDER_CHARACTERS,
        ...PET_ADULT_CHARACTERS,
        ...PET_TEEN_CHARACTERS,
        ...PET_CHILD_CHARACTERS,
        ...PET_BABY_CHARACTERS,
        ...NPC_CHARACTERS,
        ...ANIMAL_CHARACTERS,
    ];
    console.log('[Game] forPreload count:', forPreload.length);
    console.log('[Game] SPRITES count:', SPRITES.length);
    console.log('[Game] First few SPRITES:', SPRITES.slice(0, 3));

    App.preloadedResources = {};
    const preloadedResources = await App.preloadImages(forPreload);
    console.log('[Game] preloadedResources retornados:', preloadedResources.length);

    preloadedResources.forEach((resource, i) => {
        const name = forPreload[i];
        App.preloadedResources[name] = resource;
    });
    console.log('[Game] App.preloadedResources keys count:', Object.keys(App.preloadedResources).length);
    console.log('[Game] Sample preloaded keys:', Object.keys(App.preloadedResources).slice(0, 5));

    // creating game objects
    createGameObjects(App, Object2d, loadedData);

    // pet definition
    App.petDefinition = new PetDefinition({
        name: 'Little Grok',
        sprite: randomFromArray(PET_BABY_CHARACTERS),
    })
        .setStats({ is_egg: true })
        .loadStats(loadedData.pet)
        .loadAccessories(loadedData.accessories);

    // Ensure sprite is defined
    if (!App.petDefinition.sprite) {
        console.warn('[Game] Sprite not defined, using default sprite');
        App.petDefinition.sprite = randomFromArray(PET_BABY_CHARACTERS) || 'resources/img/character/chara_1b.png';
        App.petDefinition.prepareSprite();
    }

    // check automatic age up
    if (App.settings.automaticAging) {
        while (moment().isAfter(App.petDefinition.getNextAutomaticBirthdayDate())) {
            App.petDefinition.ageUp();
            App.sendAnalytics('auto_age_up', App.petDefinition.lifeStage);
        }
    }

    // put pet to sleep on start if is sleeping hour
    if (!App.petDefinition.stats.is_sleeping && !App.isTester()) {
        App.petDefinition.stats.is_sleeping = App.isSleepHour() && !loadedData.pet?.stats?.is_egg;
    }

    App.pet = App.createActivePet(App.petDefinition, { state: '' });

    if (!loadedData.pet || !Object.keys(loadedData.pet).length) {
        // first time
        setTimeout(() => {
            Activities.playEggUfoAnimation(() => App.handlers.show_set_pet_name_dialog());
        }, 100);
    }

    App.setScene(App.scene.home);
    App.applySky();

    // check if in rabbit hole
    if (App.pet.stats.current_rabbit_hole.name) {
        Activities.goToCurrentRabbitHole(false);
    }

    // simulating offline progression
    if (loadedData.lastTime) {
        handleOfflineProgression(App, loadedData);
    }

    // missions
    Missions.init(loadedData.missions);

    // load room customizations
    App.applyRoomCustomizations(loadedData.roomCustomizations);

    // check if at daycare
    if (App.pet.stats.is_at_parents) {
        Activities.stayAtParents();
    }

    // check if at vacation
    if (App.pet.stats.is_at_vacation) {
        Activities.seaVacation();
    }

    // in-game events
    handleInGameEvents();

    // random encounters
    runRandomEncounters();

    // touch / mouse pos on canvas
    registerInputUpdates();

    // START THE GAME LOOP (rendering)
    startGameLoop(App);

    // Show shell and hide loading
    setTimeout(() => {
        UI.fadeOut(document.querySelector('.loading-text'));
        // Mostrar o shell do Tamagotchi
        const shell = document.querySelector('.dom-shell');
        if (shell) shell.style.display = '';
        App.loadingEnded = true;

        // DEBUG: Verificar pet e drawer
        console.log('[Game] Pet criado:', App.pet, 'Hidden:', App.pet?.hidden);
        console.log('[Game] Pet.image:', App.pet?.image, 'naturalWidth:', App.pet?.image?.naturalWidth);
        console.log('[Game] Pet.spritesheet:', App.pet?.spritesheet);
        console.log('[Game] Drawer objects count:', App.drawer?.objects?.filter(o => o)?.length);
        console.log('[Game] Pet exists in drawer:', App.drawer?.objects?.includes(App.pet));

        // DEBUG: Listar todos objetos com z-index
        const objects = App.drawer?.objects?.filter(o => o) || [];
        console.log('[Game] Todos objetos:', objects.map(o => ({
            selector: o.selector,
            z: o.z,
            hidden: o.hidden,
            composite: o.composite,
            x: o.x, y: o.y
        })));
    }, 50);

    // rudder stack
    initRudderStack();

    // session start event
    sendSessionEvent(true);

    // saver
    setInterval(() => {
        App.save(true);
    }, App.constants.AUTO_SAVE_INTERVAL_SECS * 1000);
}

/**
 * createGameObjects - Creates base game objects
 */
function createGameObjects(App, Object2d, loadedData) {
    const lerp = globalThis.lerp;
    const clamp = globalThis.clamp;

    App.background = new Object2d({
        image: null,
        x: 0, y: 0,
        width: 96, height: 96,
        z: App.constants.BACKGROUND_Z,
        noPreload: Boolean(App.mods.length),
        static: true,
    });

    App.foods = new Object2d({
        image: App.preloadedResources[App.constants.FOOD_SPRITESHEET],
        x: 10, y: 10,
        width: 12, height: 12,
        scale: 24,
        spritesheet: {
            cellNumber: 2,
            cellSize: 24,
            rows: 33,
            columns: 33,
        },
        hidden: true,
    });

    App.uiFood = document.createElement('c-sprite');
    App.uiFood.setAttribute('width', 24);
    App.uiFood.setAttribute('height', 24);
    App.uiFood.setAttribute('index', 0);
    App.uiFood.setAttribute('src', App.constants.FOOD_SPRITESHEET);
    App.uiFood.setAttribute('class', 'ui-food');
    App.uiFood.style.visibility = 'hidden';
    document.querySelector('.graphics-wrapper').appendChild(App.uiFood);

    App.darkOverlay = new Object2d({
        img: "resources/img/background/house/dark_overlay.png",
        x: 0, y: 0,
        z: 11, opacity: 0.85,
        composite: "source-atop",
        static: true,
        opacity: 0,
        isVisible: false,
        onDraw: (me) => {
            const targetOpacity = App.pet.stats.is_sleeping && App.pet.state === 'sleeping' ? 1 : 0;
            const currentOpacity = lerp(me.opacity, targetOpacity, 0.015 * App.deltaTime);
            me.opacity = clamp(currentOpacity, 0, 1);
            me.isVisible = me.opacity > 0.2;
        }
    });

    App.sky = new Object2d({
        image: App.preloadedResources["resources/img/background/sky/night.png"],
        x: 0, y: 0, z: 99999,
        composite: "destination-over",
        static: true,
    });

    App.skyOverlay = new Object2d({
        image: App.preloadedResources["resources/img/background/sky/night_overlay.png"],
        x: 0, y: 0, z: 999,
        composite: "source-atop",
        opacity: 1,
        static: true,
        hidden: true, // TESTE: esconder para ver se afeta pet
    });

    App.skyWeather = new Object2d({
        image: App.preloadedResources["resources/img/background/sky/rain_01.png"],
        x: 0, y: 0, z: 999.1,
        composite: "xor",
        static: true,
        flipSpeed: 200,
        onDraw: (me) => {
            Object2d.animations.flip(me, me.flipSpeed);
        }
    });
}

/**
 * handleOfflineProgression - Processes offline progression
 */
function handleOfflineProgression(App, loadedData) {
    let elapsedTime = Date.now() - loadedData.lastTime;

    if (App.ENV !== 'dev') App.pet.simulateOfflineProgression(elapsedTime);

    let awaySeconds = Math.round(elapsedTime / 1000);
    let awayMinutes = Math.round(awaySeconds / 60);
    let awayHours = Math.round(awayMinutes / 60);

    let message;
    if (awaySeconds < 60) message = `${awaySeconds} seconds`;
    else if (awayMinutes < 60) message = `${awayMinutes} minutes`;
    else message = `${awayHours} hours`;

    App.awayTime = message;

    if (awaySeconds > 30 && App.ENV !== 'dev') {
        App.displayConfirm(`Welcome back!\n<b>${App.petDefinition.name}</b> missed you in those <b>${message}</b> you were away`, [
            {
                name: 'ok',
                onclick: () => { }
            }
        ]);
    }
}

// Default export
export default {
    init,
};
