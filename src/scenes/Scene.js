/**
 * TamaGROK - Scene Class
 * Base class for game scenes/locations
 * 
 * Dependencies: None (pure ES module)
 */

/**
 * Scene - Represents a game location/background
 * Each scene can have:
 * - image: background image path
 * - petX/petY: default pet position
 * - noShadows: disable pet shadows
 * - foodsX/foodsY: food items position
 * - shadowOffset: adjust shadow position
 * - onLoad: callback when scene loads
 * - onUnload: callback when scene unloads
 */
export class Scene {
    constructor(data) {
        Object.assign(this, data);
    }
}

export default Scene;
