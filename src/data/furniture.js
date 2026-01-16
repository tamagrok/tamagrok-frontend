/**
 * TamaGROK - Furniture Definitions
 * Room backgrounds, furniture pieces, and shell backgrounds
 */

/**
 * Room background definitions
 */
export const roomBackgrounds = {
    // Basic rooms
    "blue": {
        image: 'resources/img/background/house/02.png',
        price: 200,
        isNew: false,
    },
    "peachy": {
        image: 'resources/img/background/house/03.png',
        price: 250,
        isNew: false,
    },
    "princess": {
        image: 'resources/img/background/house/04.png',
        price: 300,
        isNew: false,
    },
    "futura": {
        image: 'resources/img/background/house/05.png',
        price: 200,
        isNew: false,
    },
    "rainbow": {
        image: 'resources/img/background/house/06.png',
        price: 250,
        isNew: false,
    },
    "wooden": {
        image: 'resources/img/background/house/07.png',
        price: 300,
        isNew: false,
    },
    "monster": {
        image: 'resources/img/background/house/08.png',
        price: 450,
        isNew: false,
    },
    "forest": {
        icon: 'resources/img/background/outside/09_icon.png',
        image: 'resources/img/background/outside/09.png',
        price: 450,
    },
    "silky retreat": {
        image: 'resources/img/background/house/ex_01.png',
        price: 0,
        isNew: false,
        onlineShopAccessible: true,
        unlockLikes: 80,
        unlockKey: 'bg_silky_retreat',
    },
    "silky (sky)": {
        image: 'resources/img/background/house/ex_01_fs.png',
        price: 0,
        isNew: false,
        onlineShopAccessible: true,
        unlockLikes: 80,
        unlockKey: 'bg_silky_retreat_sky',
    },
    "car city": {
        image: 'resources/img/background/house/cc_06.png',
        price: 0,
        isNew: false,
        onlineShopAccessible: true,
        unlockLikes: 100,
        unlockKey: 'bg_car_city',
    },
    "astra": {
        image: 'resources/img/background/house/cc_01.png',
        price: 250,
        isNew: false,
    },
    "seafloor": {
        image: 'resources/img/background/house/cc_02.png',
        price: 300,
        isNew: false,
    },
    "gothic": {
        image: 'resources/img/background/house/cc_03.png',
        price: 300,
        isNew: false,
    },
    "arcade": {
        image: 'resources/img/background/house/cc_05.png',
        price: 200,
        isNew: false,
    },
    "valentine": {
        image: 'resources/img/background/house/cc_04.png',
        price: 350,
        isNew: false,
    },
    "mush-room": {
        image: 'resources/img/background/house/cc_08.png',
        price: 350,
        isNew: false,
    },
    "vintage orange": {
        image: 'resources/img/background/house/cc_07.png',
        price: 250,
        isNew: false,
    },
    "pumpkin": {
        image: 'resources/img/background/house/cc_09.png',
        price: 350,
        isNew: false,
    },

    // Craftable backgrounds
    "collage": {
        image: 'resources/img/background/house/c_01.png',
        price: 350,
        isCraftable: true,
        craftingRecipe: ['red tulip', 'blue tulip', 'green tulip'],
    },

    // Bathroom backgrounds
    "plain": {
        image: 'resources/img/background/house/bathroom_01.png',
        price: 100,
        isNew: false,
        type: 'bathroom',
    },
    "nautical": {
        image: 'resources/img/background/house/bathroom_cc_01.png',
        price: 350,
        isNew: false,
        type: 'bathroom',
    },

    // Kitchen backgrounds
    "bites": {
        image: 'resources/img/background/house/kitchen_03.png',
        price: 100,
        isNew: false,
        type: 'kitchen',
    },
    "vintage": {
        image: 'resources/img/background/house/kitchen_02.png',
        price: 100,
        isNew: false,
        type: 'kitchen',
    },
    "octopus": {
        image: 'resources/img/background/house/kitchen_cc_01.png',
        price: 350,
        isNew: false,
        type: 'kitchen',
    },
    "mush-kitchen": {
        image: 'resources/img/background/house/kitchen_cc_02.png',
        price: 350,
        isNew: false,
        type: 'kitchen',
    },
};

/**
 * Furniture pieces that can be placed in rooms
 */
export const furniture = [
    // Mushroom set
    { name: 'Mushroom Couch', image: 'resources/img/furniture/mushroom_couch.png', id: "mushroom_couch", price: 200, isNew: false },
    { name: 'Mushroom Pot', image: 'resources/img/furniture/mushroom_pot.png', id: "mushroom_pot", price: 150, isNew: false },
    { name: 'Mushroom Lamp', image: 'resources/img/furniture/mushroom_lamp.png', id: "mushroom_lamp", price: 200 },

    // Vintage orange set
    { name: 'Vintage Couch', image: 'resources/img/furniture/vintage_couch.png', id: "vintage_couch", price: 200, isNew: false },
    { name: 'Vintage Cabinet', image: 'resources/img/furniture/vintage_cabinet.png', id: "vintage_cabinet", price: 150, isNew: false },
    { name: 'Vintage Plant', image: 'resources/img/furniture/vintage_plant.png', id: "vintage_plant", price: 150, isNew: false },

    // Valentine set
    { name: 'Valentine Bear', image: 'resources/img/furniture/bear_valentine.png', id: "bear_valentine", price: 200, isNew: false },
    { name: 'Valentine Heart', image: 'resources/img/furniture/broken_heart_valentine.png', id: "broken_heart_valentine", price: 160, isNew: false },
    { name: 'Valentine Cake', image: 'resources/img/furniture/cake_valentine.png', id: "cake_valentine", price: 120, isNew: false },
    { name: 'Valentine Gift', image: 'resources/img/furniture/gift_valentine.png', id: "gift_valentine", price: 120, isNew: false },
    { name: 'Valentine Chair', image: 'resources/img/furniture/chair_valentine.png', id: "chair_valentine", price: 150, isNew: false },

    // Gothic set
    { name: 'Gothic Bookcase', image: 'resources/img/furniture/bookcase_gothic.png', id: "bookcase_gothic", price: 150 },
    { name: 'Gothic Chair', image: 'resources/img/furniture/chair_gothic.png', id: "chair_gothic", price: 150 },
    { name: 'Gothic Doll', image: 'resources/img/furniture/doll_gothic.png', id: "doll_gothic", price: 120 },
    { name: 'Gothic Vase', image: 'resources/img/furniture/vase_gothic.png', id: "vase_gothic", price: 120 },
    { name: 'Gothic Statue', image: 'resources/img/furniture/statue_gothic.png', id: "statue_gothic", price: 150 },

    // Arcade set
    { name: 'Arcade Machines', image: 'resources/img/furniture/arcade_machines.png', id: "arcade_machines", price: 120 },
    { name: 'Claw Machine', image: 'resources/img/furniture/arcade_machine.png', id: "claw_machine", price: 120 },
    { name: 'Race Car Mini Bed', image: 'resources/img/furniture/race_car_minibed.png', id: "race_car_minibed", price: 120 },
    { name: 'Arcade Sofa', image: 'resources/img/furniture/sofa_arcade.png', id: "sofa_arcade", price: 120 },

    // Misc furniture
    { name: 'CLR bookshelf', image: 'resources/img/furniture/bookcase_colorful.png', id: "bookcase_colorful", price: 120 },
    { name: 'Pink Sofa', image: 'resources/img/furniture/sofa_pink.png', id: "sofa_pink", price: 150 },
    { name: 'Wooden bookshelf', image: 'resources/img/furniture/bookcase_wooden.png', id: "bookcase_wooden", price: 100 },
    { name: 'Woodleather Sofa', image: 'resources/img/furniture/sofa_woodleather.png', id: "sofa_woodleather", price: 120 },
    { name: 'Peachy Pot', image: 'resources/img/furniture/pot_peachy.png', id: "pot_peachy", price: 80 },
    { name: 'Peachy Sofa', image: 'resources/img/furniture/sofa_peachy.png', id: "sofa_peachy", price: 150 },
    { name: 'Blue Stand', image: 'resources/img/furniture/stand_blue.png', id: "stand_blue", price: 80 },
    { name: 'Blue Sofa', image: 'resources/img/furniture/sofa_blue.png', id: "sofa_blue", price: 80 },
    { name: 'Lite Stand', image: 'resources/img/furniture/stand_rainbow.png', id: "stand_rainbow", price: 120 },
    { name: 'Lite Sofa', image: 'resources/img/furniture/sofa_rainbow.png', id: "sofa_rainbow", price: 120 },
    { name: 'Astra Sofa', image: 'resources/img/furniture/sofa_astra.png', id: "sofa_astra", price: 120 },
    { name: 'Astra Cactus', image: 'resources/img/furniture/pot_astra.png', id: "pot_astra", price: 120 },
    { name: 'Big Pumpkin', image: 'resources/img/furniture/big_pumpkin.png', id: "big_pumpkin", price: 100, isNew: false },
    { name: 'Small Pumpkin', image: 'resources/img/furniture/small_pumpkin.png', id: "small_pumpkin", price: 100, isNew: false },
    { name: 'Spooky Tree', image: 'resources/img/furniture/spooky_tree.png', id: "spooky_tree", price: 50, isNew: false },
    { name: 'Pink Pillow Pile', image: 'resources/img/furniture/pink_pillow.png', id: "pink_pillow", price: 150 },
    { name: 'Girl Doll', image: 'resources/img/furniture/doll_girl.png', id: "doll_girl", price: 200 },
    { name: 'Dog Box', image: 'resources/img/furniture/dog_box.png', id: "dog_box", price: 200 },
    { name: 'Ret TV', image: 'resources/img/furniture/tv_01.png', id: "tv_01", price: 300 },
    { name: 'Orange Chair', image: 'resources/img/furniture/chair_orange.png', id: "chair_orange", price: 200 },
    { name: 'Sty Table', image: 'resources/img/furniture/table_01.png', id: "table_01", price: 250 },
    { name: 'Pink Fan', image: 'resources/img/furniture/fan.png', id: "pink_fan", price: 120 },
    { name: 'CC Cabinet', image: 'resources/img/furniture/cabinet_01.png', id: "cabinet_01", price: 120 },
    { name: 'CC Plant', image: 'resources/img/furniture/plant_01.png', id: "plant_01", price: 100 },
    { name: 'Seafloor Sofa', image: 'resources/img/furniture/seafloor_sofa.png', id: "seafloor_sofa", price: 120 },
    { name: 'Clood Sofa', image: 'resources/img/furniture/sofa_clood.png', id: "sofa_clood", price: 120 },
    { name: 'Futura Sofa', image: 'resources/img/furniture/sofa_futura.png', id: "sofa_futura", price: 120 },

    // Craftable furniture
    { name: 'Bird Stand', image: 'resources/img/furniture/bird_stand.png', id: 'bird_stand', isCraftable: true, craftingRecipe: ['kilmari', 'blue tulip', 'bamboo'] },
    { name: 'Collage Bucket', image: 'resources/img/furniture/bucket_collage.png', id: 'bucket_collage', isCraftable: true, craftingRecipe: ['cyan tulip', 'tetrocana', 'hephasto'] },
    { name: 'Sun Lamp', image: 'resources/img/furniture/lamp_sun.png', id: 'lamp_sun', isCraftable: true, craftingRecipe: ['bamboo', 'lucrios', 'yellow tulip'], hasOnDraw: 'sunLamp' },
    { name: 'Cloud Sofa', image: 'resources/img/furniture/sofa_cloud.png', id: 'sofa_cloud', isCraftable: true, craftingRecipe: ['orange tulip', 'bamboo', 'purple tulip'] },
    { name: 'City Couch', image: 'resources/img/furniture/couch_city.png', id: "couch_city", isCraftable: true, isNew: false, craftingRecipe: ['tetrocana', 'orange tulip', 'lucrios'] },
    { name: 'City Toy Car', image: 'resources/img/furniture/city_toy_car.png', id: "city_toy_car", isCraftable: true, isNew: false, craftingRecipe: ['lucrios', 'tetrocana', 'yellow tulip'] },
    { name: 'City Plant', image: 'resources/img/furniture/plant_city.png', id: "plant_city", isCraftable: true, isNew: false, craftingRecipe: ['green tulip', 'hephasto', 'bamboo'] },
];

/**
 * Shell background patterns
 */
export const shellBackgrounds = [
    { image: 'resources/img/ui/shell_background_13.png', isNew: true, isDefault: true },
    { image: 'resources/img/ui/shell_background_17.png', isNew: true },
    { image: 'resources/img/ui/shell_background_18.png', isNew: true },
    { image: 'resources/img/ui/shell_background_20.png', isNew: true },
    { image: 'resources/img/ui/shell_background_19.png', isNew: true },
    { image: 'resources/img/ui/shell_background_21.png', isNew: true },
    { image: 'resources/img/ui/shell_background_16.png', isNew: false },
    { image: 'resources/img/ui/shell_background_07.png', isNew: false },
    { image: 'resources/img/ui/shell_background_12.png', isNew: false },
    { image: 'resources/img/ui/shell_background_14.png', isNew: false },
    { image: 'resources/img/ui/shell_background_15.png', isNew: false },
    { image: 'resources/img/ui/shell_background_08.png', isNew: false },
    { image: 'resources/img/ui/shell_background_09.png', isNew: false },
    { image: 'resources/img/ui/shell_background_10.png', isNew: false },
    { image: 'resources/img/ui/shell_background_11.png', isNew: false },
    { image: 'resources/img/ui/shell_background_01.png' },
    { image: 'resources/img/ui/shell_background_03.png' },
    { image: 'resources/img/ui/shell_background_04.png' },
    { image: 'resources/img/ui/shell_background_05.png' },
    { image: 'resources/img/ui/shell_background_06.png' },
    { image: 'resources/img/ui/shell_background_cloof_01.png', name: 'cloofy', isNew: false, onlineShopAccessible: true, unlockLikes: 30, unlockKey: 'unlock_cloof_shell_bg' },
];

/**
 * Background pattern overlays
 */
export const backgroundPatterns = [
    { name: 'Snowy Stars', image: 'resources/img/ui/bg_pattern_01.png', isNew: true },
    { name: 'Shells', image: 'resources/img/ui/bg_pattern_02.png', isNew: true },
];

export default {
    roomBackgrounds,
    furniture,
    shellBackgrounds,
    backgroundPatterns,
};
