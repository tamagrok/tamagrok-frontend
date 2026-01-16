import { random } from './random.js';
import { pRandom } from './random.js';

/**
 * Get random element from array
 * @param {Array} arr - Array to pick from
 */
export function randomFromArray(arr) {
    return arr[random(0, arr.length - 1)];
}

/**
 * Get random element from array using seeded random
 * @param {Array} arr - Array to pick from
 */
export function pRandomFromArray(arr) {
    return arr[pRandom.getIntBetween(0, arr.length - 1)];
}

/**
 * Shuffle array (Fisher-Yates via sort)
 * @param {Array} array - Array to shuffle
 * @returns {Array} New shuffled array
 */
export function shuffleArray(array) {
    return [...array]
        .map(value => ({ value, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ value }) => value);
}
