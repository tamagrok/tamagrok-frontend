/**
 * TamaGROK - Modular App.js
 * Global App object built from modularized modules
 * 
 * This file rebuilds the original App object using modules in src/
 */

// Import core modules
import { Drawer, Object2d, Scene } from './core/index.js';
import scenes, { initializeScenes } from './scenes/index.js';
import { definitions } from './data/index.js';  // Food, items, accessories, etc.
import { init } from './core/game.js';
import { applySettings, setShellBackground } from './core/settingsManager.js';
import { handleInputCode, getEncodedInputCode } from './core/cheats.js';
import { handleInGameEvents } from './core/events.js';
import { queueEvent, runRandomEncounters } from './core/encounters.js';
import {
    getRandomPetDef,
    createActivePet,
    getPetDefFromParents,
    minimalizePetDef
} from './core/petFactory.js';
import {
    registerLoadEvents,
    registerInputUpdates,
    initRudderStack,
    sendSessionEvent,
    loadMods,
    handleFileLoad,
    registerOnDrawEvent,
    unregisterOnDrawEvent,
} from './core/bootstrap.js';
import {
    preloadImages,
    getPreloadedResource,
    checkResourceOverride,
    isTester,
    setScene,
    reloadScene,
    isRoomFurnishable,
    getFurnishableBackground,
    getFurnitureDefFromId,
    addEvent,
    getRecord,
    setRecord,
} from './core/sceneManager.js';

// Importa sistemas
import {
    applySky,
    setWeather,
    isWeatherEffectActive,
    applyRoomCustomizations,
} from './systems/weather.js';
import {
    handleFurnitureSpawn,
    editFurniture,
} from './systems/furniture.js';
import { handleGardenPlantsSpawn } from './systems/garden.js';
import { handleAnimalsSpawn } from './systems/animals.js';

// Import UI components
import {
    initSound,
    playSound,
    playAdvancedSound,
    vibrate,
    toggleGameplayControls,
} from './ui/components/controls.js';
import {
    displayList,
    displayConfirm,
    displayPopup,
    displaySlider,
    displayPrompt,
    closeAllDisplays,
    haveAnyDisplays,
    getBadge,
    getIcon,
    getFoodCSprite,
    getItemCSprite,
    getAccessoryCSprite,
    getGenericCSprite,
    createStepper,
    getUidUI,
    getEmptyStateUI,
    getGameplayBuffUI,
} from './ui/components/index.js';

import {
    save,
    load,
    handleSequentiallyLoad,
    sendAnalytics,
    isSleepHour,
    isSalesDay,
    isDuringChristmas,
    isChristmasDay,
    formatTo12Hours,
    pay,
    fadeScreen,
    wait,
    getSeason,
    getSeasonColor,
    getDayId,
    isWithinHour,
    addNumToObject,
    isCompanionAllowed,
    getRandomGameplayBuff,
    isGameplayBuffActive,
    getGameplayBuffDefinitionFromKey,
    getEvent,
    addRecord,
} from './services/index.js';

// Importa handlers
import * as handlers from './ui/handlers/index.js';

// Importa utils
import { pRandom, random, randomFromArray, pRandomFromArray } from './utils/random.js';
import { lerp, clamp, move } from './utils/math.js';
import { shuffleArray } from './utils/array.js';
import { ellipsis, sanitize, formatValue } from './utils/string.js';
import { setCookie, getCookie, hasCookie } from './utils/cookie.js';
import { recolorImage, downscaleImage, downloadUpscaledCanvasAsImage } from './utils/image.js';
import { downloadTextFile } from './utils/file.js';
import { getRandomName, wordBank } from './utils/nameGenerator.js';

// Exporta utils globalmente para compatibilidade
globalThis.pRandom = pRandom;
globalThis.random = random;
globalThis.randomFromArray = randomFromArray;
globalThis.pRandomFromArray = pRandomFromArray;
globalThis.lerp = lerp;
globalThis.clamp = clamp;
globalThis.move = move;
globalThis.shuffleArray = shuffleArray;
globalThis.ellipsis = ellipsis;
globalThis.sanitize = sanitize;
globalThis.formatValue = formatValue;
globalThis.setCookie = setCookie;
globalThis.getCookie = getCookie;
globalThis.hasCookie = hasCookie;
globalThis.recolorImage = recolorImage;
globalThis.downscaleImage = downscaleImage;
globalThis.downloadUpscaledCanvasAsImage = downloadUpscaledCanvasAsImage;
globalThis.downloadTextFile = downloadTextFile;
globalThis.getRandomName = getRandomName;
globalThis.wordBank = wordBank;

// Exporta classes globalmente
globalThis.Drawer = Drawer;
globalThis.Object2d = Object2d;
globalThis.Scene = Scene;

/**
 * App - Main global game object
 */
const App = {
    // Constantes base
    PI2: Math.PI * 2,
    INF: 999999999,
    deltaTime: 0,
    lastTime: 0,
    playTime: 0,
    hour: 12,
    mouse: { x: 0, y: 0 },
    userId: '_',
    userName: null,
    sessionId: Math.round(Math.random() * 9999999999),
    ENV: location.port == 5500 ? 'dev' : 'prod',
    isOnItch: false,
    isOnElectronClient: false,
    shellBackground: '',
    deferredInstallPrompt: null,
    resourceOverrides: {},
    preloadedResources: {},

    // Game state
    gameEventsHistory: {},
    misc: {},
    mods: [],
    records: {},
    temp: {},
    ownedFurniture: [],
    plants: [],
    animals: { treat: null, list: [], nextAttractMs: 0, treatBiteCount: 0 },

    // Settings
    settings: {
        screenSize: 3,
        playSound: true,
        vibrate: true,
        displayShell: true,
        displayShellButtons: true,
        displayShellLogo: true,
        shellShape: 6,
        backgroundColor: '#9945FF',
        backgroundPattern: 'resources/img/ui/bg_pattern_01.png',
        notifications: false,
        automaticAging: true,
        sleepingHoursOffset: 0,
        classicMainMenuUI: false,
        isTester: false,
        theme: false,
        shellAdditionalSize: 0,
        showWantName: true,
        genderedPets: false,
        playMusic: true,
        skillsAffectingEvolution: true,
        season: 'auto',
    },

    // Game constants
    constants: {
        ONE_HOUR: 1000 * 60 * 60,
        ONE_MINUTE: 1000 * 60,
        ONE_SECOND: 1000,
        AUTO_SAVE_INTERVAL_SECS: 6,
        FOOD_SPRITESHEET: 'resources/img/item/foods_on.png',
        FOOD_SPRITESHEET_DIMENSIONS: {
            cellNumber: 1, cellSize: 24, rows: 33, columns: 33,
        },
        ITEM_SPRITESHEET: 'resources/img/item/items.png',
        ITEM_SPRITESHEET_DIMENSIONS: {
            cellNumber: 1, cellSize: 22, rows: 10, columns: 10,
        },
        PLANT_SPRITESHEET: 'resources/img/item/plants.png',
        PLANT_SPRITESHEET_DIMENSIONS: {
            cellNumber: 1, cellSize: 24, rows: 28, columns: 28,
        },
        MISC_SPRITESHEET: 'resources/img/item/misc.png',
        MISC_SPRITESHEET_DIMENSIONS: {
            cellNumber: 1, cellSize: 24, rows: 33, columns: 33,
        },
        MAX_ANIMALS: 16,
        MAX_PLANTS: 8,
        MIN_REVIVE_GOLDS: 250,
        MAX_REVIVE_GOLDS: 1000,
        SKILL_EVOLUTION_EFFECTIVENESS: {
            bounds: 30,
            ratings: { endurance: 1, logic: 2, expression: 3 }
        },
        SLEEP_START: 21,
        SLEEP_END: 8,
        PARENT_DAYCARE_START: 8,
        PARENT_DAYCARE_END: 18,
        MAX_SHELL_SHAPES: 6,
        AFTERNOON_TIME: [12, 17],
        EVENING_TIME: [17, 20],
        NIGHT_TIME: [20, 6],
        CHRISTMAS_TIME: { start: '12-14', end: '12-31', absDay: '12-25' },
        MANUAL_AGE_HOURS_BABY: 1,
        MANUAL_AGE_HOURS_CHILD: 9,
        MANUAL_AGE_HOURS_TEEN: 12,
        MANUAL_AGE_HOURS_ADULT: 72,
        AUTO_AGE_HOURS_BABY: 24,
        AUTO_AGE_HOURS_CHILD: 36,
        AUTO_AGE_HOURS_TEEN: 48,
        AUTO_AGE_HOURS_ADULT: 336,
        WANT_TYPES: {
            food: 'food', playdate: 'playdate', item: 'item',
            minigame: 'minigame', fulfilled: 'fulfilled',
        },
        CHAR_UNLOCK_PREFIX: 'ch_unl',
        FEEDING_PICKINESS: { refeedingTolerance: 10, bufferSize: 16 },
        ONLINE_FOOD_ORDER_MARKUP: 2,
        ACTIVE_PET_Z: 5,
        NPC_PET_Z: 4.6,
        MAX_PLACED_FURNITURE: 6,
        POOP_POSITIONS: [
            { x: '75%', y: '78%', z: 4.59 },
            { x: '85%', y: '84%', z: 4.592 },
            { x: '25%', y: '80%', z: 4.593 },
            { x: '15%', y: '82%', z: 4.594 },
        ],
        ACTIVE_ITEM_Z: 4.595,
        CHRISTMAS_TREE_Z: 4.58,
        BACKGROUND_Z: -10,
        INPUT_BASE_64: '0xffbx64',
        SCHOOL: { maxClassesPerDay: 10, resetTime: { hour: 7, minute: 0, second: 0 } },
        MAX_OFFLINE_PROGRESSION_SECS: 604800,
        GENDERS: ['mars', 'venus', 'transgender', 'genderless', 'mercury', 'neuter', 'venus-mars'],
        UNDERWORLD_TREAT_CURRENCY: 'spookandy',
        SPANS: {
            monster: `<div> <img class="icon" src="resources/img/misc/devil_icon.png"></img> <b style="color: red;">monster</b> </div>`,
            angel: `<div> <img class="icon" src="resources/img/misc/angel_icon.png"></img> <b style="color: forestgreen;">angel</b> </div>`
        },
        SEASON_COLORS: {
            source: { shadow0: '#C016B2', shadow1: '#C017B2', base: '#EF1CDE', highlight: '#F248E4' },
            winter: ['#C6DDFF', '#E8F1FF', '#FFFFFF'],
            autumn: ['#CE4429', '#ED782F', '#FF9D60'],
            spring: ['#63A04B', '#7FD060', '#96F271'],
        }
    },

    // Routes
    routes: {
        BLOG: 'https://tamawebgame.github.io/blog/',
        ITCH_REVIEW: 'https://samandev.itch.io/tamaweb/rate?source=game',
        DISCORD: 'https://tamawebgame.github.io/discord',
    },

    // Scenes (will be populated by initializeScenes)
    scene: scenes,

    // Handlers UI
    handlers: handlers,

    // Definitions (food, items, accessories, etc.)
    definitions: definitions,

    // Core functions (from modules)
    // Init wrapper that initializes scenes first
    async init() {
        // Initialize scenes before game.init()
        await initializeScenes();
        console.log('[App] Scenes initialized:', Object.keys(scenes).filter(k => scenes[k]).length);
        // Call the original init from game.js
        return init();
    },
    applySettings,
    setShellBackground,
    handleInputCode,
    getEncodedInputCode,
    handleInGameEvents,
    queueEvent,
    runRandomEncounters,
    getRandomPetDef,
    createActivePet,
    getPetDefFromParents,
    minimalizePetDef,
    registerLoadEvents,
    registerInputUpdates,
    initRudderStack,
    sendSessionEvent,
    loadMods,
    handleFileLoad,
    registerOnDrawEvent,
    unregisterOnDrawEvent,

    // Systems (from modules)
    applySky,
    setWeather,
    isWeatherEffectActive,
    applyRoomCustomizations,
    handleFurnitureSpawn,
    editFurniture,
    handleGardenPlantsSpawn,
    handleAnimalsSpawn,

    // UI Controls
    initSound,
    playSound,
    playAdvancedSound,
    vibrate,
    toggleGameplayControls,

    // Scene Manager (functions extracted from original)
    preloadImages,
    getPreloadedResource,
    checkResourceOverride,
    isTester,
    setScene,
    reloadScene,
    isRoomFurnishable,
    getFurnishableBackground,
    getFurnitureDefFromId,
    addEvent,
    getRecord,
    setRecord,

    // UI Components
    displayList,
    displayConfirm,
    displayPopup,
    displaySlider,
    displayPrompt,
    closeAllDisplays,
    haveAnyDisplays,
    getBadge,
    getIcon,
    getFoodCSprite,
    getItemCSprite,
    getAccessoryCSprite,
    getGenericCSprite,
    createStepper,
    getUidUI,
    getEmptyStateUI,
    getGameplayBuffUI,

    // Services
    save,
    load,
    handleSequentiallyLoad,
    sendAnalytics,
    isSleepHour,
    isSalesDay,
    isDuringChristmas,
    isChristmasDay,
    formatTo12Hours,
    pay,
    fadeScreen,
    wait,
    getSeason,
    getSeasonColor,
    getDayId,
    isWithinHour,
    addNumToObject,
    isCompanionAllowed,
    getRandomGameplayBuff,
    isGameplayBuffActive,
    getGameplayBuffDefinitionFromKey,
    getEvent,
    addRecord,

    // Utils (also exposed globally above)
    clampWithin24HourFormat: (h) => ((h % 24) + 24) % 24,
};

// Exporta App globalmente
globalThis.App = App;

export default App;
