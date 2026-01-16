/**
 * Animals System Module
 * Manages animal spawn in scenes
 * Extracted from App.js lines 1635-1659
 */

/**
 * handleAnimalsSpawn - Manages animal spawn in the current scene
 * @param {boolean} shouldSpawn - If true, creates animals; if false, removes
 * @returns {boolean|undefined} false if didn't spawn
 */
export function handleAnimalsSpawn(shouldSpawn) {
    const App = globalThis.App;
    const Animal = globalThis.Animal;
    const random = globalThis.random;

    App.spawnedAnimals?.forEach?.(o => o?.removeObject?.());

    if (!shouldSpawn) {
        return false;
    }

    const getSpawnableAnimals = () => {
        switch (App.currentScene) {
            case App.scene.home:
                return App.animals.list?.filter(animalDef => animalDef.spawnIndoors);
        }
        return App.animals.list;
    };

    App.spawnedAnimals = getSpawnableAnimals()?.map(animalDef => {
        const animal = new Animal(animalDef, {
            x: random(0, App.drawer.bounds.width),
        });
        animal.y = animal.getValidRandomYPosition();
        return animal;
    });
}

// Default export
export default {
    handleAnimalsSpawn,
};
