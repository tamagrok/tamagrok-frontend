/**
 * pRandom - Seeded Pseudo-Random Number Generator
 * Uses Linear Congruential Generator (LCG) algorithm
 */
export const pRandom = {
    a: 1664525,
    c: 1013904223,
    m: Math.pow(2, 32),
    _private_seed: Math.round(Math.random() * (Math.pow(2, 32) - 1)),

    getInt: function () {
        this._private_seed = (this.a * this._private_seed + this.c) % this.m;
        return this._private_seed;
    },

    getFloat: function () {
        return this.getInt() / this.m;
    },

    getBool: function () {
        return (this.getIntBetween(0, 1)) ? true : false;
    },

    getIntBetween: function (min, max) {
        min = Math.ceil(min);
        max = Math.floor(max);
        return Math.floor(this.getFloat() * (max - min + 1)) + min;
    },

    getFloatBetween: function (min, max) {
        return this.getFloat() * (max - min) + min;
    },

    getPercent: function (p) {
        return (this.getFloatBetween(0, 100) > p || p <= 0) ? false : true;
    },

    save: function () {
        this._seed = this._private_seed;
    },

    load: function () {
        if (!this._seed) return false;
        this.seed = this._seed;
    },

    randomSeed: function () {
        this.seed = Math.round(Math.random() * (Math.pow(2, 32) - 1));
    },

    set seed(newSeed) {
        this._private_seed = this.hashSeed(newSeed);
    },

    get seed() {
        return this._private_seed;
    },

    hashSeed: function (seed) {
        seed ^= seed >>> 21;
        seed ^= seed << 35;
        seed ^= seed >>> 4;
        return (seed >>> 0) || 563214789;
    },
};

/**
 * Get random integer between min and max (inclusive)
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @param {number} [seeded] - Optional seed for reproducibility
 */
export function random(min, max, seeded) {
    if (seeded) {
        pRandom.save();
        pRandom.seed = seeded;
        const r = pRandom.getIntBetween(min, max);
        pRandom.load();
        return r;
    }

    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Get random element from array
 * @param {Array} arr - Array to pick from
 * @returns {any} Random element
 */
export function randomFromArray(arr) {
    if (!arr || arr.length === 0) return undefined;
    return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Get pseudo-random element from array (seeded)
 * @param {Array} arr - Array to pick from
 * @returns {any} Random element using seeded RNG
 */
export function pRandomFromArray(arr) {
    if (!arr || arr.length === 0) return undefined;
    return arr[pRandom.getIntBetween(0, arr.length - 1)];
}
