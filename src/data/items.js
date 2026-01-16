/**
 * TamaGROK - Items Definitions
 * Playable items/toys that provide fun and skills
 */

import { LIFE_STAGE } from './food.js';

const _ls = LIFE_STAGE;

/**
 * Item definitions - toys and items the pet can play with
 */
export const items = {
    "rattle": {
        sprite: 8,
        fun_replenish: 15,
        price: 50,
        interaction_time: 8100,
        age: [_ls.baby, _ls.child],
        logic_increase: 1,
    },
    "grimoire": {
        sprite: 9,
        fun_replenish: 12,
        price: 200,
        interaction_time: 8000,
        interruptable: false,
        age: [_ls.teen, _ls.adult, _ls.elder],
        endurance_increase: 1,
    },
    "bear": {
        sprite: 10,
        fun_replenish: 20,
        price: 180,
        interaction_time: 10000,
        interruptable: true,
        expression_increase: 1,
    },
    "skate": {
        sprite: 11,
        fun_replenish: 25,
        price: 250,
        interaction_time: 30000,
        interruptable: true,
        isNew: false,
        // onEnd moved to runtime injection
        hasOnEnd: 'goHome',
        age: [_ls.teen, _ls.adult, _ls.elder],
        endurance_increase: 1.5,
    },
    "foxy": {
        sprite: 1,
        fun_replenish: 15,
        price: 50,
        interaction_time: 12000,
        interruptable: true,
        expression_increase: 0.5,
    },
    "dumble": {
        sprite: 2,
        fun_replenish: 10,
        price: 100,
        age: [_ls.teen, _ls.adult],
        endurance_increase: 2,
    },
    "music player": {
        sprite: 3,
        fun_replenish: 15,
        price: 65,
        expression_increase: 1.5,
    },
    "ball": {
        sprite: 4,
        fun_replenish: 20,
        price: 35,
        interaction_time: 100000,
        interruptable: true,
        endurance_increase: 0.75,
    },
    "smartphone": {
        sprite: 5,
        fun_replenish: 30,
        price: 350,
        interaction_time: 100000,
        interruptable: true,
        age: [_ls.teen, _ls.adult, _ls.elder],
        logic_increase: 2,
    },
    "magazine": {
        sprite: 6,
        fun_replenish: 10,
        price: 20,
        interaction_time: 60000,
        interruptable: true,
        age: [_ls.child, _ls.teen, _ls.adult, _ls.elder],
        logic_increase: 1.5,
    },
    "microphone": {
        sprite: 7,
        fun_replenish: 15,
        price: 75,
        interaction_time: 60000,
        interruptable: true,
        expression_increase: 1.5,
    },
    "rubicube": {
        sprite: 12,
        fun_replenish: 15,
        price: 150,
        interaction_time: 30000,
        interruptable: true,
        isNew: false,
        logic_increase: 1.5,
    },
    "fidget spinner": {
        sprite: 13,
        fun_replenish: 20,
        price: 250,
        interaction_time: 30000,
        interruptable: true,
        isNew: false,
        age: [_ls.child, _ls.teen, _ls.adult, _ls.elder],
        expression_increase: 0.3,
    },
    "retroboy": {
        sprite: 14,
        fun_replenish: 35,
        price: 350,
        interaction_time: 30000,
        interruptable: true,
        isNew: false,
        logic_increase: 0.4,
        expression_increase: 0.5,
    },
    "robotty": {
        sprite: 15,
        fun_replenish: 28,
        price: 300,
        interaction_time: 15000,
        interruptable: true,
        isNew: false,
        logic_increase: 0.75,
    },
};

export default items;
