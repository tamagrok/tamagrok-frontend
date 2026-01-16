/**
 * Sprite Components
 * 
 * Helpers for generating custom sprites (c-sprite elements).
 * 
 * @module ui/components/sprites
 */

/**
 * getFoodCSprite - Generates food c-sprite
 * @param {number} index - Spritesheet index
 * @returns {string} c-sprite HTML
 */
export function getFoodCSprite(index) {
    const App = globalThis.App;
    const { FOOD_SPRITESHEET_DIMENSIONS, FOOD_SPRITESHEET } = App.constants;
    const size = FOOD_SPRITESHEET_DIMENSIONS.rows * FOOD_SPRITESHEET_DIMENSIONS.cellSize;
    return `<c-sprite 
        naturalWidth="${size}" 
        naturalHeight="${size}" 
        width="${FOOD_SPRITESHEET_DIMENSIONS.cellSize}" height="${FOOD_SPRITESHEET_DIMENSIONS.cellSize}" 
        index="${(index - 1)}"
        src="${FOOD_SPRITESHEET}"></c-sprite>`;
}

/**
 * getItemCSprite - Generates item c-sprite
 * @param {number} index - Spritesheet index
 * @returns {string} c-sprite HTML
 */
export function getItemCSprite(index) {
    const App = globalThis.App;
    const { ITEM_SPRITESHEET_DIMENSIONS, ITEM_SPRITESHEET } = App.constants;
    const size = ITEM_SPRITESHEET_DIMENSIONS.rows * ITEM_SPRITESHEET_DIMENSIONS.cellSize;
    return `<c-sprite 
        naturalWidth="${size}" 
        naturalHeight="${size}" 
        width="${ITEM_SPRITESHEET_DIMENSIONS.cellSize}" 
        height="${ITEM_SPRITESHEET_DIMENSIONS.cellSize}" 
        index="${(index - 1)}" 
        src="${ITEM_SPRITESHEET}"></c-sprite>`;
}

/**
 * getAccessoryCSprite - Generates accessory c-sprite
 * @param {string} name - Accessory name
 * @returns {string} c-sprite or img HTML
 */
export function getAccessoryCSprite(name) {
    const App = globalThis.App;
    const current = App.definitions.accessories[name];
    const image = App.checkResourceOverride(current.icon || current.image);
    return current.icon
        ? `<div style="width: 1"><img style="width: 36px; outline: none" src="${image}"></img></div>`
        : `<c-sprite width="64" height="36" index="0" src="${image}"></c-sprite>`;
}

/**
 * getGenericCSprite - Generates generic c-sprite
 * @param {number} index - Spritesheet index
 * @param {string} spritesheet - Spritesheet path
 * @param {Object} dimensions - Dimensions { rows, cellSize }
 * @param {string} className - CSS classes
 * @param {string} additional - Additional attributes
 * @returns {string} c-sprite HTML
 */
export function getGenericCSprite(index, spritesheet, dimensions, className = '', additional = '') {
    const size = dimensions.rows * dimensions.cellSize;
    return `<c-sprite 
        naturalWidth="${size}" 
        naturalHeight="${size}" 
        width="${dimensions.cellSize}" 
        height="${dimensions.cellSize}" 
        index="${(index - 1)}" 
        class="${className}"
        src="${spritesheet}"
        ${additional}></c-sprite>`;
}

/**
 * getPlantCSprite - Generates plant c-sprite (delegates to Plant)
 * @param {string} name - Plant name
 * @param {number} stage - Growth stage
 * @param {string} className - CSS classes
 * @returns {string} c-sprite HTML
 */
export function getPlantCSprite(name, stage, className) {
    const Plant = globalThis.Plant;
    return Plant.getCSprite(name, stage, className);
}

/**
 * getPersona - Generates avatar with name
 * @param {string} name - Name
 * @param {string} image - Image URL
 * @returns {string} persona HTML
 */
export function getPersona(name, image) {
    return `
        <img style="height: inherit; width: 32px; object-fit: contain; margin-right: 10px" src="${image}"></img>
        <span class="overflow-hidden ellipsis">${name}<span>
    `;
}

/**
 * getHarvestIcons - Generates harvest icons
 * @param {Array} plantNameList - List of plant names
 * @param {string} delimiter - Delimiter
 * @param {string} disabledClassName - Disabled class
 * @returns {string} icons HTML
 */
export function getHarvestIcons(plantNameList, delimiter = ' + ', disabledClassName = '') {
    const App = globalThis.App;
    const Plant = globalThis.Plant;
    return plantNameList.map(plantName => {
        const hasInInventory = App.pet.inventory.harvests[plantName];
        return Plant.getCSprite(plantName, undefined, hasInInventory ? 'enabled' : disabledClassName);
    }).join(delimiter);
}

/**
 * getHarvestInventoryUI - Generates harvest inventory UI
 * @param {Function} filterFn - Filter function
 * @returns {string} inventory HTML
 */
export function getHarvestInventoryUI(filterFn = () => true) {
    const App = globalThis.App;
    const Plant = globalThis.Plant;

    const harvestsToShow = Object.keys(App.pet.inventory.harvests)
        .map(name => ({ amount: App.pet.inventory.harvests[name], name, def: Plant.getDefinitionByName(name) }))
        .filter(item => item.amount)
        .filter(filterFn);

    if (!harvestsToShow.length) {
        return App.getEmptyStateUI('Empty inventory');
    }

    return `
    ${harvestsToShow
            .map(item => `<div onclick="App.displayPopup('${item.name} <div><b>x${item.amount}</b></div>')" class="flex align-center flex-gap-05">${Plant.getCSprite(item.name)} <span><small>x</small>${item.amount}</span></div>`)
            .join('')}
    `;
}

/**
 * getEmptyStateUI - Generates empty state UI
 * @param {string} text - Text
 * @param {string} icon - FontAwesome icon
 * @returns {string} empty state HTML
 */
export function getEmptyStateUI(text, icon = 'fa-ghost') {
    return `<small class="flex-center width-full flex-gap-05 opacity-half">
        <i class="fa-solid ${icon}"></i>
        <i>${text}</i>
    </small>`;
}

/**
 * getUidUI - Generates user UID UI
 * @returns {string} UID HTML
 */
export function getUidUI() {
    const App = globalThis.App;
    const UID = App.userName
        ? `${(App.userName ?? '') + '-' + App.userId?.toString().slice(0, 5)}`
        : '';
    const isClipboardAvailable = "clipboard" in navigator && !App.isOnItch && UID;
    return `
        <div class="user-id surface-stylized inner-padding text-transform-none">
            <div class="flex flex-dir-col">
                <small>uid:</small>
                <span>${UID}</span>
            </div>
            <small onclick="App.handlers.copyToClipboard('${UID}')" class="${isClipboardAvailable ? 'flex' : 'hidden'} justify-end"> 
                <button class="generic-btn stylized uppercase" id="copy-btn"> 
                    <i class="fa-solid fa-copy"></i>
                </button> 
            </small>
        </div>
    `;
}

/**
 * getIcon - Generates FontAwesome icon
 * @param {string} iconName - Icon name
 * @param {boolean} noRightMargin - No right margin
 * @param {string} color - Color
 * @returns {string} icon HTML
 */
export function getIcon(iconName, noRightMargin, color) {
    const App = globalThis.App;

    if (iconName.startsWith('special:')) {
        const iconDef = App.definitions.icons[iconName.replace('special:', '')];
        return getIcon(iconDef.icon, noRightMargin, iconDef.color);
    }
    const style = `${!noRightMargin ? 'margin-right:10px;' : ''}${color ? `color:${color};` : ''}`;
    return `<i class="fa-solid fa-${iconName}" style="${style}"></i>`;
}

/**
 * getGameplayBuffUI - Generates gameplay buff UI
 * @param {Object|string} buff - Buff definition or key
 * @returns {string} buff HTML
 */
export function getGameplayBuffUI(buff) {
    const App = globalThis.App;

    if (typeof buff === 'string') buff = App.getGameplayBuffDefinitionFromKey(buff);

    const getTypeUI = () => {
        let color = '';
        switch (buff.type) {
            case 'garden': color = 'green'; break;
        }
        return `<span style="color: ${color}"> <i class="fa-solid fa-arrow-circle-up icon"></i> ${buff.type}</span> Buff`;
    };

    return `
        <div class="font-small flex flex-dir-col gameplay-buff-container">
            <div style="opacity: 0.75;"> ${getTypeUI()} </div>
            <b style="color: #3d00ff"> ${buff.name}</b>
            <i>${buff.description}</i>
        </div>
    `;
}

// Default export
export default {
    getFoodCSprite,
    getItemCSprite,
    getAccessoryCSprite,
    getGenericCSprite,
    getPlantCSprite,
    getPersona,
    getHarvestIcons,
    getHarvestInventoryUI,
    getEmptyStateUI,
    getUidUI,
    getIcon,
    getGameplayBuffUI,
};
