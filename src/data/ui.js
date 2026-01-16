/**
 * TamaGROK - UI and Menu Definitions
 * Icons, themes, menus, and outside activities
 */

/**
 * Stat icons with FontAwesome classes and colors
 */
export const icons = {
    "gold": {
        icon: "sack-dollar",
        color: "orange"
    },
    "expression": {
        icon: "wand-magic-sparkles",
        color: "pink"
    },
    "logic": {
        icon: "brain",
        color: "lightblue"
    },
    "endurance": {
        icon: "dumbbell",
        color: "lime"
    },
    "food": {
        icon: "drumstick-bite",
        color: "orange"
    },
    "sleep": {
        icon: "moon",
        color: "white"
    },
    "fun": {
        icon: "smile",
        color: "#b8ff0d"
    },
    "discipline": {
        icon: "scale-balanced",
        color: "#ffb1ee"
    },
};

/**
 * Available UI themes
 */
export const themes = [
    'default',
    'pardis',
    'sunset',
    'uni',
    'color lavender',
    'color pink',
    'color azure',
    'color gray',
    'color red',
    'color blue',
    'color green',
    'color purple',
    'color black',
    'color slateblue',
];

/**
 * Main menu items
 * onclick handlers are references for runtime injection
 */
export const mainMenu = [
    { id: 'stats', icon: 'fa-dashboard', handler: 'open_stats_menu' },
    { id: 'feeding', icon: 'fa-cutlery', handler: 'open_feeding_menu' },
    { id: 'bath', icon: 'fa-bath', handler: 'open_bathroom_menu' },
    { id: 'care', icon: 'fa-house-chimney-user', handler: 'open_care_menu' },
    { id: 'activity', icon: 'fa-door-open', handler: 'open_activity_list' },
    { id: 'stuff', icon: 'fa-box-open', handler: 'open_stuff_menu' },
    { id: 'phone', icon: 'fa-mobile-alt', handler: 'open_phone' },
    { id: 'settings', icon: 'fa-gear', handler: 'open_settings' },
];

/**
 * Outside activity locations
 * onEnter handlers are references for runtime injection
 */
export const outsideActivities = [
    {
        name: "Home",
        image: 'resources/img/misc/activity_building_home.png',
        handler: 'go_to_home',
        isHome: true,
    },
    {
        name: "Mall",
        image: 'resources/img/misc/activity_building_mall.png',
        handler: 'goToMall',
    },
    {
        name: "Market",
        image: 'resources/img/misc/activity_building_market.png',
        handler: 'goToMarket',
    },
    {
        name: "Game Center",
        image: 'resources/img/misc/activity_building_arcade.png',
        handler: 'goToArcade',
        hasBadge: true,
    },
    {
        name: 'Homeworld Getaways',
        image: 'resources/img/misc/activity_building_homeworld_getaway.png',
        handler: 'open_rabbitholes_list',
        minLifeStage: 'child', // disabled if lifeStage <= child
    },
    {
        name: 'Fortune Teller',
        image: 'resources/img/misc/activity_building_fortune_teller.png',
        handler: 'open_fortune_teller',
    },
    {
        name: 'Park',
        image: 'resources/img/misc/activity_building_park.png',
        handler: 'go_to_park',
    },
    {
        name: 'School',
        image: 'resources/img/misc/activity_building_school.png',
        handler: 'go_to_school',
        lifeStageRange: ['child', 'teen'], // only child-teen
    },
    {
        name: "Hospital",
        image: 'resources/img/misc/activity_building_hospital.png',
        handler: 'go_to_clinic',
    },
    {
        name: "Restaurant",
        image: 'resources/img/misc/activity_building_restaurant.png',
        handler: 'goToRestaurant',
    },
    {
        name: 'Work',
        image: 'resources/img/misc/activity_building_work.png',
        handler: 'open_works_list',
        minLifeStage: 'adult', // requires adult+
    },
    {
        name: 'Underworld Entrance',
        image: 'resources/img/misc/activity_building_underworld.png',
        handler: 'goToUnderworldEntrance',
    },
];

export default {
    icons,
    themes,
    mainMenu,
    outsideActivities,
};
