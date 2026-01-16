/**
 * TamaGROK - Plants Definitions
 * Garden plants that can be grown
 */

/**
 * Plant definitions for the garden
 */
export const plants = {
    // Edible plants
    "cabbage": {
        sprite: 29,
        price: 5,
    },
    "tomato": {
        sprite: 33,
        price: 5,
    },
    "lettuce": {
        sprite: 37,
        price: 5,
    },
    "carrot": {
        sprite: 41,
        price: 5,
    },
    "potato": {
        sprite: 45,
        price: 5,
    },
    "sweet potato": {
        sprite: 49,
        price: 5,
    },
    "watermelon": {
        sprite: 53,
        price: 8,
    },
    "peach": {
        sprite: 57,
        price: 5,
    },

    // Inedible decorative plants
    "bamboo": {
        sprite: 77,
        price: 10,
        inedible: true,
    },

    // Tulips (all inedible, used for crafting)
    "purple tulip": {
        sprite: 1,
        price: 5,
        inedible: true,
    },
    "cyan tulip": {
        sprite: 5,
        price: 5,
        inedible: true,
    },
    "blue tulip": {
        sprite: 9,
        price: 5,
        inedible: true,
    },
    "green tulip": {
        sprite: 13,
        price: 5,
        inedible: true,
    },
    "yellow tulip": {
        sprite: 17,
        price: 5,
        inedible: true,
    },
    "orange tulip": {
        sprite: 21,
        price: 5,
        inedible: true,
    },
    "red tulip": {
        sprite: 25,
        price: 5,
        inedible: true,
    },

    // Rocky ores (inedible, used for crafting)
    "tetrocana": {
        sprite: 61,
        price: 15,
        inedible: true,
    },
    "lucrios": {
        sprite: 65,
        price: 15,
        inedible: true,
    },
    "hephasto": {
        sprite: 69,
        price: 15,
        inedible: true,
    },
    "kilmari": {
        sprite: 73,
        price: 15,
        inedible: true,
    },
};

export default plants;
