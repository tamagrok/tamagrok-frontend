/**
 * Garden System
 * Manages plant spawn in the garden
 * Extracted from App.js lines 1603-1634
 */

/**
 * handleGardenPlantsSpawn - Manages plant spawn in the garden
 * @param {boolean} shouldSpawn - If true, creates plants; if false, removes
 * @returns {boolean|undefined} false if didn't spawn
 */
export function handleGardenPlantsSpawn(shouldSpawn) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;

    App.spawnedPlants?.forEach(o => o.removeObject());

    if (!shouldSpawn) {
        return false;
    }

    const getPlantPosition = (i) => {
        const xOffset = 2, yOffset = 40;
        const maxCols = 4;
        return {
            x: (i % maxCols === 0) ? xOffset : xOffset + (23 * (i % maxCols)),
            y: yOffset + (Math.floor(i / maxCols) * 20),
        };
    };

    App.spawnedPlants = [];
    for (let i = 0; i < App.constants.MAX_PLANTS; i++) {
        let currentPlant = App.plants?.at(i);

        const position = getPlantPosition(i);
        const patch = new Object2d({
            img: `resources/img/misc/garden_patch_01.png`,
            x: position.x,
            y: position.y + 12,
            // prevent patches from sharing 1 image element
            noPreload: true,
        });
        currentPlant?.createObject2d(patch);
        App.spawnedPlants.push(patch);
    }
}

// Default export
export default {
    handleGardenPlantsSpawn,
};
