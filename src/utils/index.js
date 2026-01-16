/**
 * TamaGROK Utils Module
 * Re-exports all utility functions
 */

// Random number generation
export { pRandom, random } from './random.js';

// Math utilities
export { lerp, clamp, move } from './math.js';

// Array utilities
export { randomFromArray, pRandomFromArray, shuffleArray } from './array.js';

// String utilities
export { ellipsis, sanitize, containsHtmlTags } from './string.js';

// Cookie utilities
export { setCookie, getCookie } from './cookie.js';

// Image utilities
export {
    downloadUpscaledCanvasAsImage,
    downscaleImage,
    hexToRgb,
    recolorImage
} from './image.js';

// File utilities
export { downloadTextFile, hashCode, generateTimestamp } from './file.js';

// Name generation
export { getRandomName, wordBank, generateRandomSentence } from './nameGenerator.js';
