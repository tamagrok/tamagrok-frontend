/**
 * TamaGROK Pre-Bootstrap
 * Defines ONLY the minimum necessary BEFORE legacy scripts load
 * 
 * IMPORTANT: This script loads BEFORE ES6 modules.
 * The modules (main.js) OVERWRITE the placeholders defined here.
 */

// ============================================================
// CONSTANTS - needed for Definitions.js
// ============================================================
const LIFE_STAGE = {
    baby: 0,
    child: 0.5,
    teen: 1,
    adult: 2,
    elder: 3,
};

const GHOST_TYPE = {
    angel: 1,
    devil: 2,
};

globalThis.LIFE_STAGE = LIFE_STAGE;
globalThis.GHOST_TYPE = GHOST_TYPE;

// ============================================================
// PetDefinition PLACEHOLDER - will be overwritten by modular
// Only needed for Definitions.js that uses PetDefinition.LIFE_STAGE
// ============================================================
globalThis.PetDefinition = {
    LIFE_STAGE,
    GHOST_TYPE,
};

// ============================================================
// App PLACEHOLDER - will be overwritten by modular App.js
// ============================================================
globalThis.App = globalThis.App || {
    definitions: {},
    constants: {},
    scene: {},
    temp: {},
    settings: {},
    pet: null,
    petDefinition: null,
    handlers: {},
    currentScene: null,
    animals: { list: [] },
    plants: [],
    preloadedResources: {},
    deltaTime: 16,
    time: Date.now(),
    INF: 999999999,
};

// App placeholder functions (will be overwritten)
globalThis.App.getPreloadedResource = (src) => {
    const img = new Image();
    img.src = src;
    return img;
};
globalThis.App.getIcon = (name, html) => html ? `<i class="fa-solid fa-${name}"></i>` : name;
globalThis.App.getBadge = (text, type) => `<span class="badge ${type || ''}">${text || ''}</span>`;
globalThis.App.getFoodCSprite = () => `<span class="food-sprite"></span>`;
globalThis.App.getItemCSprite = () => `<span class="item-sprite"></span>`;
globalThis.App.getAccessoryCSprite = () => `<span class="accessory-sprite"></span>`;
globalThis.App.getGenericCSprite = () => `<span class="sprite"></span>`;
globalThis.App.getRecord = () => true;
globalThis.App.addNumToObject = (obj, key, num) => { obj[key] = (obj[key] || 0) + num; };
globalThis.App.displayList = () => { };
globalThis.App.displayConfirm = () => { };
globalThis.App.displayPopup = () => { };
globalThis.App.displaySlider = () => { };
globalThis.App.closeAllDisplays = () => { };
globalThis.App.toggleGameplayControls = () => { };
globalThis.App.setScene = () => { };
globalThis.App.fadeScreen = () => { };
globalThis.App.playSound = () => { };
globalThis.App.sendAnalytics = () => { };
globalThis.App.save = () => { };
globalThis.App.isSalesDay = () => false;
globalThis.App.isDuringChristmas = () => false;
globalThis.App.registerOnDrawEvent = () => { };
globalThis.App.unregisterOnDrawEvent = () => { };
globalThis.App.createStepper = () => ({ node: document.createElement('div') });
globalThis.App.pay = (amount) => {
    if (globalThis.App.pet?.stats?.gold >= amount) {
        globalThis.App.pet.stats.gold -= amount;
        return true;
    }
    return false;
};
globalThis.App.checkResourceOverride = (path) => path;

// ============================================================
// Missions PLACEHOLDER - will be used if no module
// ============================================================
globalThis.Missions = globalThis.Missions || {
    current: [],
    currentPts: 0,
    currentStep: 0,
    refreshTime: 0,
    MAX_STEPS: 4,
    TYPES: {
        food: 'food',
        pat: 'pat',
        gift: 'gift',
        cook: 'cook',
        win_game: 'win_game',
        online_interact: 'online_interact',
        buy_food: 'buy_food',
        playdate: 'playdate',
        check_social_post: 'check_social_post',
        find_park_friend: 'find_park_friend',
        use_bath: 'use_bath',
        use_toilet: 'use_toilet',
        clean_room: 'clean_room',
        visit_doctor: 'visit_doctor',
        fulfill_want: 'fulfill_want',
        play_item: 'play_item',
        visit_online_hub: 'visit_online_hub',
        visit_mall: 'visit_mall',
        visit_market: 'visit_market',
        visit_restaurant: 'visit_restaurant',
        plant_in_garden: 'plant_in_garden',
        water_crop: 'water_crop',
        play_with_animal: 'play_with_animal',
        feed_animal: 'feed_animal',
        order_food: 'order_food',
        earn_school_points: 'earn_school_points',
    },
    TYPE_DESCRIPTIONS: {
        food: 'Eat food',
        pat: 'Pat your pet',
        gift: 'Give gift to a friend',
        cook: 'Cook',
        win_game: 'Win at the game center',
    },
    init(data) {
        if (data?.current) this.current = data.current;
        if (data?.currentPts) this.currentPts = data.currentPts;
        if (data?.currentStep) this.currentStep = data.currentStep;
        if (data?.refreshTime) this.refreshTime = data.refreshTime;
        if (this.refreshTime < Date.now()) this.refresh();
    },
    done(type, attribute0) {
        if (!this.current?.length) return;
        const mission = this.current.find(m => m.type === type);
        if (!mission) return;
        mission.counter = (mission.counter || 0) + (attribute0 ?? 1);
        if (mission.counter >= mission.targetCount) {
            mission.counter = mission.targetCount;
            mission.isDone = true;
        }
    },
    refresh() {
        const oneDay = 1000 * 60 * 60 * 24;
        this.current = [];
        this.currentStep = 0;
        if (!this.refreshTime) this.refreshTime = Date.now() + oneDay;
        else while (this.refreshTime < Date.now()) this.refreshTime += oneDay;

        const types = Object.keys(this.TYPES);
        for (let i = 0; i < 8; i++) {
            let type;
            while (!type || this.current.find(m => m.type === type)) {
                type = globalThis.randomFromArray?.(types) || types[Math.floor(Math.random() * types.length)];
            }
            this.current.push({
                type,
                counter: 0,
                targetCount: Math.floor(Math.random() * 3) + 1,
                pts: 25,
            });
        }
    },
    hasUnclaimedRewards() { return false; },
    openMenu() { console.log('[Missions] Menu not implemented yet'); },
    openRewardsMenu() { console.log('[Missions] Rewards menu not implemented yet'); },
};

// ============================================================
// Helpers - global utility functions
// ============================================================
globalThis.random = globalThis.random || ((min, max) => Math.floor(Math.random() * (max - min + 1)) + min);
globalThis.randomFromArray = globalThis.randomFromArray || ((arr) => arr[Math.floor(Math.random() * arr.length)]);
globalThis.clamp = globalThis.clamp || ((val, min, max) => Math.min(Math.max(val, min), max));
globalThis.lerp = globalThis.lerp || ((a, b, t) => a + (b - a) * t);
globalThis.ellipsis = globalThis.ellipsis || ((str, length = 15) => {
    if (str?.length > length) return str?.slice(0, length).concat('…');
    return str;
});

// ============================================================
// UI Helper placeholder
// ============================================================
globalThis.UI = globalThis.UI || {
    lastClickedButton: null,
    create: (props) => {
        const e = document.createElement(props?.componentType || 'div');
        Object.keys(props).forEach(propName => {
            if (propName === 'parent' && props.parent) {
                props.parent.appendChild(e);
            } else if (propName === 'onClick') {
                e.onclick = () => props.onClick(e);
            } else if (propName !== 'children' && propName !== 'componentType') {
                e[propName] = props[propName];
            }
        });
        if (props.children) {
            props.children.forEach(child => globalThis.UI.create({ ...child, parent: e }));
        }
        return e;
    },
    genericListContainer: () => {
        const list = document.querySelector('.cloneables .generic-list-container')?.cloneNode(true) || document.createElement('div');
        list.close = () => list.remove();
        list.transitionAnim = () => { };
        document.querySelector('.screen-wrapper')?.appendChild(list);
        return list;
    },
    attachScrollableIndicator: () => { },
    fadeOut: (element, timeMs, onEnd) => {
        if (!timeMs) timeMs = 300;
        element?.classList?.add('fade-out');
        if (element) element.style['animation-duration'] = `${timeMs}ms`;
        setTimeout(() => {
            if (element) element.style.display = 'none';
            if (onEnd) onEnd(element);
        }, timeMs);
    },
    hide: (element) => { if (element) element.style.display = 'none'; },
    show: (element) => { if (element) element.style.display = ''; },
    empty: (className) => {
        const e = document.createElement('div');
        if (className) e.className = className;
        return e;
    },
};

console.log('[PreBootstrap] Placeholders created: PetDefinition.LIFE_STAGE, App, Missions, UI, helpers');
