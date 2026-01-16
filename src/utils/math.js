/**
 * Linear interpolation between start and end
 * @param {number} s - Start value
 * @param {number} e - End value
 * @param {number} p - Progress (0-1)
 */
export function lerp(s, e, p) {
    return (1 - p) * s + p * e;
}

/**
 * Clamp a number between min and max
 * @param {number} n - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 */
export function clamp(n, min, max) {
    if (n < min) n = min;
    if (n > max) n = max;
    return n;
}

/**
 * Move a value towards a target by a fixed amount
 * @param {number} s - Current value
 * @param {number} e - Target value
 * @param {number} amount - Step amount
 */
export function move(s, e, amount) {
    if (s > e) {
        s -= amount;
        if (s < e) s = e;
    } else if (s < e) {
        s += amount;
        if (s > e) s = e;
    } else {
        s = e;
    }
    return s;
}
