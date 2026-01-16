/**
 * Inventory Handlers
 * 
 * Handlers for inventory management: food, items, accessories,
 * seeds, furniture, craftables, backgrounds.
 * 
 * @module ui/handlers/inventory
 */

/**
 * open_food_list - Opens food list
 * @param {Object} options - List options
 * @param {boolean} options.buyMode - Buy mode
 * @param {boolean} options.sellMode - Sell mode  
 * @param {string} options.filterType - Filter by type (food, treat, med)
 * @param {boolean} options.getListOnly - Returns only the list without displaying
 * @param {boolean} options.allowCookableOnly - Allow cookableOnly items
 * @param {number} options.age - Filter by minimum age
 * @returns {Element|Array} Food list or array if getListOnly
 */
export function open_food_list(options = {}) {
    const App = globalThis.App;
    const Activities = globalThis.Activities;
    const PetDefinition = globalThis.PetDefinition;

    const { buyMode, sellMode, filterType, getListOnly, allowCookableOnly, age } = options;

    let list = [];
    let sliderInstance;
    const salesDay = App.isSalesDay();

    for (let foodName of Object.keys(App.definitions.food)) {
        const current = App.definitions.food[foodName];

        // Skip items not owned in usage mode
        if (!App.pet.inventory.food[foodName] && !buyMode) continue;

        // Skip by type
        if (filterType && current.type !== filterType) continue;

        // Skip cookableOnly unless allowed
        if (current.cookableOnly && !allowCookableOnly) continue;

        // Skip by age
        if (age && current.age && !current.age.includes(age)) continue;

        // Calculate price
        let price = current.price;
        if (salesDay) price = Math.round(price / 2);
        if (sellMode) price = Math.round(price * 0.4);

        const iconElement = App.getFoodCSprite(current.sprite);
        const owned = App.pet.inventory.food[foodName] || 0;

        list.push({
            current,
            foodName,
            disabled: owned <= 0,
            isNew: !!current.isNew,
            shortName: `<div class="icon">${iconElement}</div> <span class="ellipsis">${foodName.toUpperCase()}</span>`,
            name: `
                ${iconElement} 
                ${foodName.toUpperCase()} (x${owned}) 
                <b>${buyMode || sellMode ? `$${price}` : ''}</b> 
                ${current.isNew ? App.getBadge('new!') : ''}
            `,
            onclick: (btn, listEl) => {
                if (buyMode) {
                    if (!App.pay(price)) return true;
                    App.addNumToObject(App.pet.inventory.food, foodName, 1);
                    App.handlers.open_food_list({ ...options, activeIndex: sliderInstance?.getCurrentIndex() });
                    return false;
                }

                if (sellMode) {
                    if (!App.pet.inventory.food[foodName]) {
                        App.displayPopup(`You don't have any ${foodName} to sell!`);
                        return true;
                    }
                    App.pet.inventory.food[foodName] -= 1;
                    App.pet.stats.gold += price;
                    App.handlers.open_food_list({ ...options, activeIndex: sliderInstance?.getCurrentIndex() });
                    return false;
                }

                // Use mode
                if ("age" in current && !current.age?.includes(App.petDefinition.lifeStage)) {
                    return App.displayPopup(`This food is not appropriate for ${App.petDefinition.name}'s age!`);
                }

                Activities.useFood({ ...current, name: foodName });
            }
        });
    }

    if (getListOnly) return list;

    if (!list.length) {
        App.displayPopup(`No ${filterType || 'food'} available`, 2000);
        return;
    }

    list = list.sort((a, b) => b.isNew - a.isNew);
    sliderInstance = App.displaySlider(
        list,
        options.activeIndex,
        { accept: buyMode ? 'Purchase' : sellMode ? 'Sell' : 'Use' },
        buyMode || sellMode ? `$${App.pet.stats.gold + (salesDay ? ` <span class="sales-notice">DISCOUNT DAY!</span>` : '')}` : null
    );
    return sliderInstance;
}

/**
 * open_feeding_menu - Opens feeding menu
 * Options: give food, give snack, cook
 */
export function open_feeding_menu() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    App.displayList([
        {
            name: 'give food',
            onclick: () => {
                App.handlers.open_food_list({ filterType: 'food' });
                return true;
            }
        },
        {
            name: 'give snack',
            onclick: () => {
                App.handlers.open_food_list({ filterType: 'treat' });
                return true;
            }
        },
        {
            name: 'cook',
            onclick: () => {
                Activities.goToCook();
            }
        }
    ], null, 'Feeding');
}

/**
 * open_seed_list - Opens seeds list
 * @param {boolean} buyMode - Buy mode
 * @param {number} activeIndex - Active index
 */
export function open_seed_list(buyMode, activeIndex) {
    const App = globalThis.App;

    let list = [];
    let sliderInstance;
    const salesDay = App.isSalesDay();

    for (let seedName of Object.keys(App.definitions.plant)) {
        const current = App.definitions.plant[seedName];

        if (!App.pet.inventory.seeds[seedName] && !buyMode) continue;

        let price = current.price;
        if (salesDay) price = Math.round(price / 2);

        const iconElement = App.getPlantCSprite(current.sprite, 3);
        const owned = App.pet.inventory.seeds[seedName] || 0;

        list.push({
            isNew: !!current.isNew,
            shortName: `<div class="icon">${iconElement}</div> <span class="ellipsis">${seedName.toUpperCase()}</span>`,
            name: `
                ${iconElement} 
                ${seedName.toUpperCase()} (x${owned}) 
                <b>${buyMode ? `$${price}` : ''}</b> 
                ${current.isNew ? App.getBadge('new!') : ''}
            `,
            onclick: (btn, listEl) => {
                if (buyMode) {
                    if (!App.pay(price)) return true;
                    App.addNumToObject(App.pet.inventory.seeds, seedName, 1);
                    App.handlers.open_seed_list(true, sliderInstance?.getCurrentIndex());
                    return false;
                }
            }
        });
    }

    if (!list.length) {
        App.displayPopup(`You don't have any seeds, purchase some from the market`, 2000);
        return;
    }

    list = list.sort((a, b) => b.isNew - a.isNew);
    sliderInstance = App.displaySlider(
        list,
        activeIndex,
        { accept: buyMode ? 'Purchase' : 'Use' },
        buyMode ? `$${App.pet.stats.gold + (salesDay ? ` <span class="sales-notice">DISCOUNT DAY!</span>` : '')}` : null
    );
    return sliderInstance;
}

/**
 * open_item_list - Opens items list
 * @param {boolean} buyMode - Buy mode
 * @param {number} activeIndex - Active index
 * @param {Function} customPayload - Custom callback
 */
export function open_item_list(buyMode, activeIndex, customPayload) {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    let list = [];
    let sliderInstance;
    const salesDay = App.isSalesDay();

    for (let item of Object.keys(App.definitions.item)) {
        if (!App.pet.inventory.item[item] && !buyMode) continue;

        let current = App.definitions.item[item];

        let price = current.price;
        if (salesDay) price = Math.round(price / 2);

        const iconElement = App.getItemCSprite(current.sprite);

        list.push({
            isNew: !!current.isNew,
            shortName: `<div class="icon">${iconElement}</div> <span class="ellipsis">${item.toUpperCase()}</span>`,
            name: `
                ${iconElement} 
                ${item.toUpperCase()} (x${App.pet.inventory.item[item] || 0}) 
                <b>${buyMode ? `$${price}` : ''}</b> 
                ${current.isNew ? App.getBadge('new!') : ''}
            `,
            onclick: (btn, listEl) => {
                if (buyMode) {
                    if (!App.pay(price)) return true;
                    App.temp.purchasedMallItem = true;
                    App.addNumToObject(App.pet.inventory.item, item, 1);
                    let nList = App.handlers.open_item_list(true, sliderInstance?.getCurrentIndex());
                    return false;
                }

                if (customPayload) {
                    return customPayload({ ...current, name: item });
                }

                if ("age" in current && !current.age?.includes(App.petDefinition.lifeStage)) {
                    return App.displayPopup(`This item is not appropriate for ${App.petDefinition.name}'s age!`);
                }
                Activities.useItem({ ...current, name: item });
            }
        });
    }

    if (!list.length) {
        App.displayPopup(`You don't have any items, purchase some from the mall`, 2000);
        return;
    }

    list = list.sort((a, b) => b.isNew - a.isNew);
    sliderInstance = App.displaySlider(list, activeIndex, { accept: buyMode ? 'Purchase' : 'Use' }, buyMode ? `$${App.pet.stats.gold + (salesDay ? ` <span class="sales-notice">DISCOUNT DAY!</span>` : '')}` : null);
    return sliderInstance;
}

/**
 * open_accessory_list - Opens accessories list
 * @param {Object} props - Properties
 */
export function open_accessory_list(props = {}) {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    const { buyMode, activeIndex, accessShop, onClose } = props;

    let list = [];
    let sliderInstance;
    const salesDay = App.isSalesDay();

    for (let accessoryName of Object.keys(App.definitions.accessories)) {
        if (!App.pet.inventory.accessory[accessoryName] && !buyMode) continue;

        let current = App.definitions.accessories[accessoryName];

        if (buyMode && (current.isCraftable || current.price === -1)) continue;
        if (buyMode && accessShop !== current.accessShop) continue;

        if (current.unlockKey && !App.getRecord(current.unlockKey)) continue;

        let price = current.price;
        if (salesDay) price = Math.round(price / 2);

        const equipped = App.petDefinition.accessories.includes(accessoryName);
        const owned = App.pet.inventory.accessory[accessoryName];

        const reopen = (buyMode) => {
            if (!buyMode) App.handlers.open_stuff_menu();
            App.handlers.open_accessory_list({
                ...props,
                activeIndex: sliderInstance?.getCurrentIndex()
            });
            return false;
        };

        const accessoryIcon = App.getAccessoryCSprite(accessoryName);

        list.push({
            isNew: !!current.isNew,
            shortName: `<span class="ellipsis">${accessoryName.toUpperCase()}</span>`,
            name: `
                ${accessoryIcon}
                ${accessoryName.toUpperCase()} 
                <b>
                ${buyMode
                    ? owned ? 'OWNED' : `$${price}`
                    : equipped ? 'EQUIPPED' : 'NOT EQUIPPED'
                }
                </b> 
                ${current.isNew ? App.getBadge('new!') : ''}
            `,
            onclick: (btn, listEl) => {
                if (buyMode) {
                    if (App.pet.inventory.accessory[accessoryName]) {
                        App.displayPopup('You already own this accessory');
                        return true;
                    }
                    if (!App.pay(price)) return true;
                    App.temp.purchasedMallItem = true;
                    App.pet.inventory.accessory[accessoryName] = true;
                    return reopen(buyMode);
                }

                // toggle equip mode
                if (equipped) App.petDefinition.accessories.splice(App.petDefinition.accessories.indexOf(accessoryName), 1);
                else App.petDefinition.accessories.push(accessoryName);
                Activities.getDressed(() => App.pet.equipAccessories(), reopen, !equipped);
                App.sendAnalytics('accessory', `${accessoryName} (${!equipped})`);
            }
        });
    }

    if (!list.length) {
        App.displayPopup(`You don't have any accessories, purchase some from the mall`, 2000);
        return;
    }

    list = list.sort((a, b) => b.isNew - a.isNew);
    sliderInstance = App.displaySlider(
        list,
        activeIndex,
        { accept: buyMode ? 'Purchase' : 'Toggle' },
        buyMode ? `$${App.pet.stats.gold + (salesDay ? ` <span class="sales-notice">DISCOUNT DAY!</span>` : '')}` : null
    );
    return sliderInstance;
}

/**
 * open_furniture_list - Opens furniture list for purchase
 * @param {number} activeIndex - Active index
 */
export function open_furniture_list(activeIndex) {
    const App = globalThis.App;

    let list = [];
    let sliderInstance;
    const salesDay = App.isSalesDay();

    App.definitions.furniture.forEach(current => {
        if (current.isCraftable) return;

        let price = current.price ?? 1;
        if (salesDay) price = Math.round(price / 2);
        const owned = !!App.ownedFurniture.find(f => f.id === current.id);

        const reopen = () => {
            App.handlers.open_furniture_list(sliderInstance?.getCurrentIndex());
            return false;
        };

        const image = App.checkResourceOverride(current.image);
        const name = `
        <img style="min-height: 64px; object-fit: contain;" src="${image}"></img> 
        ${current.name.toUpperCase()} 
        <b>${owned ? 'OWNED' : `$${price}`}</b> 
        ${current.isNew ? App.getBadge('new!') : ''}
        `;

        list.push({
            isNew: !!current.isNew,
            shortName: `<span class="ellipsis">${current.name.toUpperCase()}</span>`,
            name,
            onclick: (btn, listEl) => {
                if (owned) return App.displayPopup(`You already own the this furniture!`);

                if (!App.pay(price)) return true;
                App.temp.purchasedMallItem = true;

                App.ownedFurniture.push({
                    id: current.id,
                    x: '50%', y: '50%',
                    isActive: false
                });

                return reopen();
            }
        });
    });

    list = list.sort((a, b) => b.isNew - a.isNew);
    sliderInstance = App.displaySlider(
        list,
        activeIndex,
        { accept: 'Purchase' },
        `$${App.pet.stats.gold + (salesDay ? ` <span class="sales-notice">DISCOUNT DAY!</span>` : '')}`
    );
    return sliderInstance;
}

/**
 * open_active_furniture_list - Opens active furniture list in the room
 */
export function open_active_furniture_list() {
    const App = globalThis.App;

    const list = [
        ...App.activeFurnitureObjects.map(savedFurniture => {
            const furnitureDef = App.getFurnitureDefFromId(savedFurniture.def.id);
            const persona = App.getPersona(furnitureDef.name, furnitureDef.image);
            return {
                name: persona,
                onclick: () => {
                    return App.displayList([
                        {
                            name: `<div class="flex flex-center height-auto">${persona}</div>`,
                            type: 'text',
                        },
                        {
                            name: 'edit position',
                            onclick: () => {
                                App.closeAllDisplays();
                                App.editFurniture(savedFurniture, () => {
                                    App.handlers.open_active_furniture_list();
                                });
                            }
                        },
                        {
                            name: 'remove',
                            class: 'back-btn',
                            onclick: () => {
                                return App.displayConfirm(`Are you sure you want to remove this furniture from the room?`, [
                                    {
                                        name: 'yes',
                                        onclick: () => {
                                            savedFurniture.def.isActive = false;
                                            App.handleFurnitureSpawn();
                                            App.closeAllDisplays();
                                            App.handlers.open_active_furniture_list();
                                        }
                                    },
                                    {
                                        name: 'no',
                                        class: 'back-btn',
                                        onclick: () => { }
                                    }
                                ]);
                            }
                        }
                    ]);
                }
            };
        })
    ];

    const occupiedLength = list.length;
    for (let i = 0; i < App.constants.MAX_PLACED_FURNITURE - occupiedLength; i++) {
        list.push({
            name: '<div class="width-full flex-center"> + </div>',
            onclick: () => {
                const furnitureList = App.ownedFurniture?.filter(f => !f.isActive)
                    .slice()
                    .reverse()
                    .map(furniture => {
                        const def = App.getFurnitureDefFromId(furniture.id);
                        return {
                            _ignore: !def,
                            name: App.getPersona(def?.name, def?.image),
                            onclick: () => {
                                furniture.isActive = true;
                                App.closeAllDisplays();
                                const furnitureObjects = App.handleFurnitureSpawn();
                                const currentObject = furnitureObjects.find(f => f.def.id === def.id);
                                App.editFurniture(currentObject, (state) => {
                                    if (!state) {
                                        furniture.isActive = false;
                                    }
                                    App.handleFurnitureSpawn();
                                    App.handlers.open_active_furniture_list();
                                });
                            }
                        };
                    });

                if (!App.ownedFurniture?.length || !furnitureList.length) {
                    return App.displayPopup("You don't own any furniture, purchase some from the mall");
                }

                return App.displayList(furnitureList, null, 'Add furniture');
            }
        });
    }

    return App.displayList([...list]);
}

/**
 * open_craftables_list - Opens craftable items list
 */
export function open_craftables_list() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    let sliderInstance;
    const { room_background: roomBackgroundDefs, accessories: accessoryDefs } = App.definitions;

    const removeOneHarvestFromInventory = (name) => {
        if (App.pet.inventory.harvests[name] > 0)
            App.pet.inventory.harvests[name] -= 1;
    };

    const getCraftableUIDef = (current, type, owned) => ({
        current,
        isNew: !!current.isNew,
        shortName: `<span class="ellipsis">${current.name.toUpperCase()}</span>`,
        name: `
            ${current.icon ??
            `<img style="width: min-content; align-self: center;" src="${App.checkResourceOverride(current.image)}"></img>`
            }
            ${current.name.toUpperCase()} 
            <small>${type}</small>
            <b class="flex-center flex-dir-row">
            ${owned ? 'OWNED'
                : App.getHarvestIcons(current.craftingRecipe, undefined, 'opacity-half')
            }
            </b> 
            ${current.isNew ? App.getBadge('new!') : ''}
        `,
        onclick: () => {
            if (owned) return App.displayPopup(`You already own the this ${type}!`);

            const hasAllIngredients = current.craftingRecipe.every(ingredientName => App.pet.inventory.harvests[ingredientName]);
            if (!hasAllIngredients) return App.displayPopup(`You cannot craft this ${type} due to missing ingredients`);

            current.craftingRecipe.forEach(ingredient => removeOneHarvestFromInventory(ingredient));

            App.displayPopup(`Crafted x1 <b>${current.name}</b>!`);

            switch (type) {
                case "room":
                    App.closeAllDisplays();
                    Activities.redecorRoom();
                    App.scene.home.image = App.checkResourceOverride(current.image);
                    break;
                case "furniture":
                    App.ownedFurniture.push({
                        id: current.id,
                        x: '50%', y: '50%',
                        isActive: false
                    });
                    break;
                case "accessory":
                    App.pet.inventory.accessory[current.name] = true;
                    break;
            }

            App.sendAnalytics('craft', current.name);
            App.pet.stats.current_expression += 2;
            App.pet.stats.current_logic += 3;
        }
    });

    // room backgrounds
    const rooms = Object.keys(roomBackgroundDefs)
        .map(roomName => ({ ...roomBackgroundDefs[roomName], image: App.getFurnishableBackground(roomBackgroundDefs[roomName].image), name: roomName }))
        .filter(room => room.isCraftable)
        .map(current => getCraftableUIDef(current, 'room', current.image === App.scene.home.image));

    // furniture
    const furniture = App.definitions.furniture
        .filter(item => item.isCraftable)
        .map(current => getCraftableUIDef(current, 'furniture', !!App.ownedFurniture.find(f => f.id === current.id)));

    // accessories
    const accessories = Object.keys(accessoryDefs)
        .map(name => ({ ...accessoryDefs[name], name }))
        .filter(current => current.isCraftable)
        .map(current => getCraftableUIDef({ ...current, icon: App.getAccessoryCSprite(current.name) }, 'accessory'));

    const list = [
        ...rooms,
        ...furniture,
        ...accessories,
    ].sort((a, b) => b.isNew - a.isNew);

    sliderInstance = App.displaySlider(list, null, { accept: 'Craft' });
    return sliderInstance;
}

/**
 * open_room_background_list - Opens room backgrounds list
 * @param {boolean} onlyFurnishables - Only customizable ones
 * @param {Function} filterFn - Additional filter
 */
export function open_room_background_list(onlyFurnishables, filterFn) {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    let list = [];
    let sliderInstance;
    const salesDay = App.isSalesDay();

    for (let room of Object.keys(App.definitions.room_background)) {
        const absCurrent = App.definitions.room_background[room];

        if (filterFn && !filterFn(absCurrent)) continue;
        else if (!filterFn && absCurrent.isCraftable) continue;

        let current =
            onlyFurnishables ?
                { ...absCurrent, image: App.getFurnishableBackground(absCurrent.image) } :
                absCurrent;

        if (current.unlockKey && !App.getRecord(current.unlockKey)) continue;

        let price = current.price;
        if (onlyFurnishables) price /= 1.5;
        if (salesDay) price = price / 2;
        price = Math.round(price);

        const roomType = current.type ?? 'home';
        const scene = App.scene[roomType];
        if (!scene) return console.error('Invalid scene:', { roomType, scene });

        const defaultTypeImage = scene.image || App.scene.home.image;
        const icon = current.icon || current.image;

        list.push({
            isNew: !!current.isNew,
            shortName: `<span class="ellipsis">${room.toUpperCase()}</span>`,
            name: `<img style="min-height: 64px" src="${App.checkResourceOverride(icon)}"></img> ${room.toUpperCase()} <b>$${price}</b> ${current.isNew ? App.getBadge('new!') : ''}`,
            onclick: (btn, listEl) => {
                if (current.image === defaultTypeImage) {
                    App.displayPopup('You already own this room');
                    return true;
                }

                if (!App.pay(price)) return true;

                App.closeAllDisplays();
                App.setScene(scene, true);
                Activities.redecorRoom();
                scene.image = current.image;

                App.sendAnalytics('home_background_change', scene.image);

                return false;
            }
        });
    }

    list = list.sort((a, b) => b.isNew - a.isNew);
    sliderInstance = App.displaySlider(list, null, { accept: 'Purchase' }, `$${App.pet.stats.gold + (salesDay ? ` <span class="sales-notice">DISCOUNT DAY!</span>` : '')}`);
    return sliderInstance;
}

/**
 * open_shell_background_list - Opens shell backgrounds list
 */
export function open_shell_background_list() {
    const App = globalThis.App;

    let sliderInstance;
    const list = App.definitions.shell_background
        .filter(current => !(current.unlockKey && !App.getRecord(current.unlockKey)))
        .sort((a, b) => b.isNew - a.isNew)
        .map(current => {
            return {
                name: `<img src="${current.image}"></img>${current.isNew ? App.getBadge('new!') : ''}`,
                onclick: (btn, listEl) => {
                    App.setShellBackground(current.image);
                    return true;
                }
            };
        });

    sliderInstance = App.displaySlider(list, null, { accept: 'Set' });
    return sliderInstance;
}

/**
 * open_background_pattern_list - Opens background patterns list
 */
export function open_background_pattern_list() {
    const App = globalThis.App;

    let sliderInstance;
    const list = App.definitions.background_pattern
        .filter(current => !(current.unlockKey && !App.getRecord(current.unlockKey)))
        .sort((a, b) => b.isNew - a.isNew)
        .map(current => {
            return {
                name: `
                <img style="box-shadow: inset 0 0 0 100vw #0000009e;" src="${current.image}"></img>
                ${current.isNew ? App.getBadge('new!') : ''}
                <div>
                    ${current.name}
                </div>
            `,
                onclick: () => {
                    if (App.settings.backgroundPattern === current.image) App.settings.backgroundPattern = false;
                    else App.settings.backgroundPattern = current.image;
                    App.applySettings();
                    App.save();
                    return true;
                }
            };
        });

    sliderInstance = App.displaySlider(list, null, { accept: 'Toggle' });
    return sliderInstance;
}

/**
 * open_food_stats - Opens food stats
 * @param {Object} food - Food definition
 */
export function open_food_stats(food) {
    const App = globalThis.App;
    const UI = globalThis.UI;

    const list = UI.genericListContainer();
    const content = UI.empty();

    content.innerHTML = `
        <div class="inner-padding b-radius-10 surface-stylized flex flex-dir-col flex-gap-1">
            <div class="flex-center">
                ${App.getFoodCSprite(food.sprite, 'x3')}
                <b>${food.name?.toUpperCase() || 'Unknown'}</b>
            </div>
            <hr>
            <div class="flex-between">
                <span>Hunger:</span>
                <b>+${food.hunger_replenish || 0}</b>
            </div>
            <div class="flex-between">
                <span>Fun:</span>
                <b>+${food.fun_replenish || 0}</b>
            </div>
            <div class="flex-between">
                <span>Health:</span>
                <b>+${food.health_replenish || 0}</b>
            </div>
        </div>
    `;

    list.appendChild(content);
}

/**
 * open_plant_stats - Opens plant stats
 * @param {Object} plant - Plant definition
 */
export function open_plant_stats(plant) {
    const App = globalThis.App;
    const UI = globalThis.UI;

    const list = UI.genericListContainer();
    const content = UI.empty();

    content.innerHTML = `
        <div class="inner-padding b-radius-10 surface-stylized flex flex-dir-col flex-gap-1">
            <div class="flex-center">
                ${App.getPlantCSprite(plant.sprite, 3, 'x3')}
                <b>${plant.name?.toUpperCase() || 'Unknown'}</b>
            </div>
            <hr>
            <div class="flex-between">
                <span>Growth Time:</span>
                <b>${plant.growthTime || 'Unknown'}</b>
            </div>
            <div class="flex-between">
                <span>Price:</span>
                <b>$${plant.price || 0}</b>
            </div>
        </div>
    `;

    list.appendChild(content);
}

// Default export
export default {
    open_food_list,
    open_feeding_menu,
    open_seed_list,
    open_item_list,
    open_accessory_list,
    open_furniture_list,
    open_active_furniture_list,
    open_craftables_list,
    open_room_background_list,
    open_shell_background_list,
    open_background_pattern_list,
    open_food_stats,
    open_plant_stats,
};
