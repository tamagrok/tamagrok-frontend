/**
 * TamaGROK - Accessories Definitions
 * Wearable items for pets
 */

/**
 * Accessory definitions - items pets can wear
 * Note: Complex accessories with createFn are marked with hasCreateFn for runtime injection
 */
export const accessories = {
    "crown": {
        image: 'resources/img/accessory/crown_01.png',
        front: true,
        price: 250,
    },
    'wings': {
        image: 'resources/img/accessory/wings_01.png',
        front: false,
        price: 350,
    },
    'witch hat': {
        image: 'resources/img/accessory/witch_hat_01.png',
        front: true,
        price: 300,
    },
    'frooties': {
        image: 'resources/img/accessory/frooties_01.png',
        front: false,
        price: 200,
    },
    'secretary': {
        icon: 'resources/img/accessory/secretary_01_icon.png',
        image_sprite: 'resources/img/accessory/secretary_01.png',
        front: false,
        price: 500,
        isNew: false,
        hasCreateFn: 'secretary', // Complex animated accessory
    },
    'mini band': {
        icon: 'resources/img/accessory/mini_band_01_icon.png',
        image: 'resources/img/accessory/mini_band_01.png',
        front: true,
        price: 200,
        isNew: false,
    },
    'cloof': {
        icon: 'resources/img/accessory/cloof_01.png',
        image_sprite: 'resources/img/accessory/cloof_01.png',
        front: false,
        price: 0,
        isNew: false,
        onlineShopAccessible: true,
        unlockLikes: 50,
        unlockKey: 'unlock_cloof',
        hasCreateFn: 'cloof', // Flying companion
    },
    'pumpkin': {
        image: 'resources/img/accessory/pumpkin_01.png',
        front: true,
        price: 150,
        isNew: false,
    },
    // Gothic set
    'demon wings': {
        image: 'resources/img/accessory/demon_wings_01.png',
        front: false,
        price: 350,
        isNew: false,
    },
    'fork': {
        image: 'resources/img/accessory/fork_01.png',
        front: true,
        price: 250,
        isNew: false,
    },
    'gothic hat': {
        image: 'resources/img/accessory/gothic_hat_01.png',
        front: true,
        price: 350,
        isNew: false,
    },
    'cupid wings': {
        icon: 'resources/img/accessory/cupid_wings_01_icon.png',
        image: 'resources/img/accessory/cupid_wings_01.png',
        front: false,
        price: 350,
        isNew: false,
    },
    'purple headphones': {
        image: 'resources/img/accessory/purple_headphones_01.png',
        front: true,
        price: 300,
        isNew: false,
    },
    // Valentine set
    'bear hat': {
        image: 'resources/img/accessory/bear_hat_01.png',
        front: true,
        price: 400,
        isNew: false,
    },
    'bunny balloon': {
        image: 'resources/img/accessory/bunny_balloon_01.png',
        front: true,
        price: 350,
        isNew: false,
    },
    // Craftable accessories
    'rainbow': {
        image: 'resources/img/accessory/rainbow_01.png',
        front: false,
        isCraftable: true,
        craftingRecipe: ['red tulip', 'cyan tulip', 'yellow tulip'],
    },
    'rainbow hat': {
        image: 'resources/img/accessory/rainbow_hat_01.png',
        front: true,
        isCraftable: true,
        craftingRecipe: ['blue tulip', 'purple tulip', 'green tulip'],
    },
    'bouquet': {
        image: 'resources/img/accessory/bouquet_01.png',
        front: true,
        isCraftable: true,
        craftingRecipe: ['red tulip', 'purple tulip', 'yellow tulip'],
    },
    // Special (not buyable)
    'reviver hood': {
        image: 'resources/img/accessory/reviver_hood_01.png',
        front: true,
        price: -1, // not buyable
    },
    'angel halo': {
        image: 'resources/img/accessory/angel_halo_01.png',
        front: true,
        price: -1,
    },
    'demon horns': {
        image: 'resources/img/accessory/demon_horns_01.png',
        front: true,
        price: -1,
    },
    'angel wings': {
        image: 'resources/img/accessory/angel_wings_01.png',
        front: false,
        price: -1,
        hasOnDraw: 'angelWings', // Animated flapping
    },
    'monster wings': {
        image: 'resources/img/accessory/demon_wings_02.png',
        front: false,
        price: -1,
        hasOnDraw: 'monsterWings', // Animated flapping
    },
    // Underworld shop accessories
    'cone cap': {
        image: 'resources/img/accessory/cone_cap_01.png',
        front: true,
        price: 250,
        isNew: false,
        accessShop: 'devilsTown',
    },
    'dd head': {
        image: 'resources/img/accessory/deer_head_01.png',
        front: true,
        price: 250,
        isNew: false,
        accessShop: 'devilsTown',
    },
    'tilted fedora': {
        image: 'resources/img/accessory/fedora_01.png',
        front: true,
        price: 200,
        isNew: false,
        accessShop: 'devilsTown',
    },
    'kings crown': {
        image: 'resources/img/accessory/kings_crown_01.png',
        front: true,
        price: 350,
        isNew: false,
        accessShop: 'devilsTown',
    },
    'kings rod': {
        image: 'resources/img/accessory/kings_rod.png',
        front: true,
        price: 300,
        isNew: false,
        accessShop: 'devilsTown',
    },
    'monster hands': {
        image: 'resources/img/accessory/monster_hands_01.png',
        front: false,
        price: 400,
        isNew: false,
        accessShop: 'devilsTown',
    },
    'woodland headdress': {
        image: 'resources/img/accessory/woodland_headdress_01.png',
        front: true,
        price: 350,
        isNew: false,
        accessShop: 'devilsTown',
    },
    'tv head': {
        image: 'resources/img/accessory/tv_head_01.png',
        front: true,
        price: 350,
        isNew: false,
        accessShop: 'devilsTown',
    },
    'santa hat': {
        image: 'resources/img/accessory/santa_hat_01.png',
        front: true,
        price: 350,
        isNew: true,
        accessShop: 'none',
    },
};

export default accessories;
