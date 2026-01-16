/**
 * Activities Handlers
 * 
 * Handlers for opening game activity lists.
 * School, mall, market, arcade, underworld, rabbitholes.
 * 
 * @module ui/handlers/activities
 */

import { random } from '../../utils/random.js';

/**
 * open_activity_list - Opens main outside activities list
 * @param {boolean} noIndexReset - If true, don't reset the index
 */
export function open_activity_list(noIndexReset) {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    if (!noIndexReset) App.temp[App.handlers.getOutsideActivityId()] = 1;

    return Activities.goToActivities({
        activities: [
            ...App.definitions.outside_activities
        ]
    });
}

/**
 * open_school_activity_list - Opens school activities menu
 * Expression, Logic, Endurance with minigames
 */
export function open_school_activity_list() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    const backFn = () => {
        App.handlers.open_activity_list(true);
    };

    const getFlipCardsDifficulty = (stat) => {
        if (stat < 6) {
            return { activeCards: 1, maxCards: 4, maxAttempts: 2 };
        } else if (stat < 15) {
            return { activeCards: 1, maxCards: 8, maxAttempts: 3 };
        } else if (stat <= 30) {
            return { activeCards: 1, maxCards: 12, maxAttempts: 3 };
        } else if (stat <= 60) {
            return { activeCards: 2, maxCards: 12 };
        } else {
            return { activeCards: 3, maxCards: 12, maxAttempts: 5 };
        }
    };

    const countClassVisit = (payload) => {
        if (App.pet.stats.schoolClassesToday >= App.constants.SCHOOL.maxClassesPerDay) {
            App.handlers.show_attended_school_limit_message();
            return true;
        }
        App.pet.stats.schoolClassesToday += 1;
        App.pet.stats.current_discipline += random(1, 4);
        return payload();
    };

    const startClassGame = (text, payload) => {
        App.displayPopup(text, 2000, () => countClassVisit(payload));
    };

    const flipCardsDescription = `Keep track of cards with the ${App.getIcon('star', true)} symbol and select them after the shuffle!`;

    return App.displayList([
        {
            name: `${App.getIcon('special:expression')} Expression`,
            onclick: () => {
                return App.displayList([
                    {
                        name: 'Tune Practice',
                        onclick: () => {
                            startClassGame(
                                'Remember the order the blocks light up, and recreate it when the light turns on!',
                                () => Activities.school_ExpressionGame({
                                    onEndFn: (pts) => {
                                        App.pet.stats.current_expression += pts;
                                    }
                                })
                            );
                        }
                    },
                    {
                        name: 'Flip Cards',
                        onclick: () => startClassGame(flipCardsDescription, () => Activities.school_CardShuffleGame({
                            ...getFlipCardsDifficulty(App.pet.stats.current_expression),
                            skillIcon: 'special:expression',
                            onEndFn: (pts) => {
                                App.pet.stats.current_expression += pts;
                            }
                        }))
                    }
                ]);
            }
        },
        {
            name: `${App.getIcon('special:logic')} Logic`,
            onclick: () => {
                return App.displayList([
                    {
                        name: 'Track',
                        onclick: () => startClassGame(`Keep track of the card with the ${App.getIcon('star', true)} symbol and select it after the shuffle!`, () => Activities.school_CardShuffleGame({
                            activeCards: 1,
                            maxCards: 4,
                            swapDelay: 200,
                            maxSwaps: 10,
                            maxAttempts: 1,
                            skillIcon: 'special:logic',
                            onEndFn: (pts) => {
                                App.pet.stats.current_logic += pts;
                            }
                        }))
                    },
                    {
                        name: 'Flip Cards',
                        onclick: () => startClassGame(flipCardsDescription, () => Activities.school_CardShuffleGame({
                            ...getFlipCardsDifficulty(App.pet.stats.current_logic),
                            skillIcon: 'special:logic',
                            onEndFn: (pts) => {
                                App.pet.stats.current_logic += pts;
                            }
                        }))
                    },
                ]);
            }
        },
        {
            name: `${App.getIcon('special:endurance')} Endurance`,
            onclick: () => {
                return App.displayList([
                    {
                        name: 'Skipping Rope',
                        onclick: () => {
                            startClassGame('Jump at the perfect time to avoid touching the rope!', () => Activities.school_EnduranceGame({
                                onEndFn: (pts) => {
                                    App.pet.stats.current_endurance += pts;
                                }
                            }));
                        }
                    },
                    {
                        name: 'Flip Cards',
                        onclick: () => startClassGame(flipCardsDescription, () => Activities.school_CardShuffleGame({
                            ...getFlipCardsDifficulty(App.pet.stats.current_endurance),
                            skillIcon: 'special:endurance',
                            onEndFn: (pts) => {
                                App.pet.stats.current_endurance += pts;
                            }
                        }))
                    }
                ]);
            }
        },
    ], backFn);
}

/**
 * open_mall_activity_list - Opens mall menu
 * Items, accessories, decoration, furniture
 */
export function open_mall_activity_list() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    const hasNewMainDecor = Object.keys(App.definitions.room_background).some(key => {
        const room = App.definitions.room_background[key];
        if (room.type) return false;
        const isUnlocked = room.unlockKey ? App.getRecord(room.unlockKey) : true;
        return room.isNew && isUnlocked && !room.isCraftable;
    });

    const hasNewKitchenDecor = Object.keys(App.definitions.room_background).some(key => {
        const room = App.definitions.room_background[key];
        if (room.type !== 'kitchen') return false;
        const isUnlocked = room.unlockKey ? App.getRecord(room.unlockKey) : true;
        return room.isNew && isUnlocked && !room.isCraftable;
    });

    const hasNewBathroomDecor = Object.keys(App.definitions.room_background).some(key => {
        const room = App.definitions.room_background[key];
        if (room.type !== 'bathroom') return false;
        const isUnlocked = room.unlockKey ? App.getRecord(room.unlockKey) : true;
        return room.isNew && isUnlocked && !room.isCraftable;
    });

    const hasNewAccessory = Object.keys(App.definitions.accessories).some(key => {
        const accessory = App.definitions.accessories[key];
        const isUnlocked = accessory.unlockKey ? App.getRecord(accessory.unlockKey) : true;
        const accessShopExclusive = accessory.accessShop;
        return accessory.isNew && isUnlocked && !accessory.isCraftable && !accessShopExclusive;
    });

    const hasNewItem = Object.keys(App.definitions.item).some(key => {
        const isUnlocked = App.definitions.item[key].unlockKey ? App.getRecord(App.definitions.item[key].unlockKey) : true;
        return App.definitions.item[key].isNew && isUnlocked;
    });

    const hasNewFurniture = Object.keys(App.definitions.furniture).some(key => {
        const furniture = App.definitions.furniture[key];
        const isUnlocked = furniture.unlockKey ? App.getRecord(furniture.unlockKey) : true;
        return furniture.isNew && isUnlocked && !furniture.isCraftable;
    });

    const backFn = () => {
        if (App.temp.purchasedMallItem) {
            App.temp.purchasedMallItem = false;
            App.closeAllDisplays();
            Activities.receivePurchasedItems(() => App.handlers.open_activity_list(true));
        } else {
            App.handlers.open_activity_list(true);
        }
    };

    App.displayList([
        {
            name: `buy items ${hasNewItem ? App.getBadge('new!') : ''}`,
            onclick: () => {
                App.handlers.open_item_list(true);
                return true;
            }
        },
        {
            name: `buy accessories ${hasNewAccessory ? App.getBadge('new!') : ''}`,
            onclick: () => {
                App.handlers.open_accessory_list({ buyMode: true });
                return true;
            }
        },
        {
            name: `redécor room ${hasNewMainDecor ? App.getBadge('new!') : ''}`,
            onclick: () => {
                const createFilterFn = (type) => {
                    return (e) => e.type === type && !e.isCraftable;
                };
                return App.displayList([
                    {
                        name: `main room ${hasNewMainDecor ? App.getBadge('new!') : ''}`,
                        onclick: () => {
                            return App.displayList([
                                {
                                    name: `Pre-furnished ${hasNewMainDecor ? App.getBadge('new!') : ''}`,
                                    onclick: () => App.handlers.open_room_background_list(false, createFilterFn()),
                                },
                                {
                                    name: `Customizable ${hasNewMainDecor ? App.getBadge('new!') : ''}`,
                                    onclick: () => App.handlers.open_room_background_list(true, createFilterFn())
                                },
                                {
                                    type: 'info',
                                    name: 'Place up to 5 furniture items of your choosing in customizable rooms.',
                                },
                            ]);
                        }
                    },
                    {
                        name: `bathroom ${hasNewBathroomDecor ? App.getBadge('new!') : ''}`,
                        onclick: () => App.handlers.open_room_background_list(false, createFilterFn('bathroom')),
                    },
                    {
                        name: `kitchen ${hasNewKitchenDecor ? App.getBadge('new!') : ''}`,
                        onclick: () => App.handlers.open_room_background_list(false, createFilterFn('kitchen')),
                    }
                ]);
            }
        },
        {
            name: `Buy furniture ${hasNewFurniture ? App.getBadge('new!') : ''}`,
            onclick: () => {
                App.handlers.open_furniture_list();
                return true;
            }
        }
    ], backFn);
}

/**
 * open_market_menu - Opens market menu
 * Purchase food, snacks, medicine, seeds, sell
 */
export function open_market_menu() {
    const App = globalThis.App;

    const backFn = () => {
        App.handlers.open_activity_list(true);
    };

    App.displayList([
        {
            name: 'purchase food',
            onclick: () => {
                App.handlers.open_food_list({ buyMode: true, filterType: 'food' });
                return true;
            }
        },
        {
            name: 'purchase snacks',
            onclick: () => {
                App.handlers.open_food_list({ buyMode: true, filterType: 'treat' });
                return true;
            }
        },
        {
            name: 'purchase meds',
            onclick: () => {
                App.handlers.open_food_list({ buyMode: true, filterType: 'med' });
                return true;
            }
        },
        {
            name: `purchase seeds`,
            onclick: () => {
                App.handlers.open_seed_list(true);
                return true;
            }
        },
        {
            name: `sell`,
            onclick: () => {
                App.handlers.open_sell_list();
                return true;
            }
        },
        {
            name: `Shop stock changes daily, so check back often for new offers!`,
            type: 'info',
        },
    ], backFn);
}

/**
 * open_sell_list - Opens item selling menu
 */
export function open_sell_list() {
    const App = globalThis.App;

    App.displayList([
        {
            name: 'food',
            onclick: () => {
                App.handlers.open_food_list({ sellMode: true });
                return true;
            }
        },
        {
            name: 'You can sell special items (★) for more than the market price',
            type: 'info',
        }
    ]);
}

/**
 * open_game_list - Opens arcade minigames list
 */
export function open_game_list() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;
    const PetDefinition = globalThis.PetDefinition;

    const tutorialDisplayTime = 2000;
    const backFn = () => {
        App.handlers.open_activity_list(true);
    };

    App.displayList([
        {
            _disable: App.petDefinition.lifeStage < PetDefinition.LIFE_STAGE.child,
            name: `flags ${App.getBadge()}`,
            onclick: () => {
                const image = `
                <div class="flex justify-center">
                    <img src="resources/img/ui/flags.png"></img>
                </div>
                `;
                App.displayPopup(`Tap when both flags are facing down! ${image}`, tutorialDisplayTime, () => Activities.flagsGame());
                return false;
            }
        },
        {
            name: `crop match`,
            onclick: () => {
                App.displayPopup(`Memorize the sequence of crops as they appear!`, tutorialDisplayTime, () => Activities.plantMatchingGame());
                return false;
            }
        },
        {
            _disable: App.petDefinition.lifeStage < PetDefinition.LIFE_STAGE.child,
            name: `pet grooming`,
            onclick: () => {
                App.displayPopup(`Press the wash icon <i class="fa-solid fa-hands-wash"></i> as much as possible before the timer runs out!`, tutorialDisplayTime, () => Activities.dogWashingGame());
                return false;
            }
        },
        {
            name: `mimic`,
            onclick: () => {
                const imgPath = 'resources/img/ui/';
                const images = `
                <div class="flex justify-center">
                    <img src="${imgPath}facing_left.png"></img>
                    <img src="${imgPath}facing_center.png"></img>
                    <img src="${imgPath}facing_right.png"></img>
                </div>
                `;
                App.displayPopup(`Try to predict your opponents next stance ${images} and mimic them!`, tutorialDisplayTime, () => Activities.opponentMimicGame());
                return false;
            }
        },
        {
            name: `catch`,
            onclick: () => {
                App.displayPopup(`Catch as much <img src="resources/img/misc/heart_particle_01.png"></img> while avoiding <img src="resources/img/misc/falling_poop.png"></img>`, tutorialDisplayTime, () => Activities.fallingStuffGame());
                return false;
            }
        },
        {
            _disable: App.petDefinition.lifeStage < PetDefinition.LIFE_STAGE.child,
            name: 'rod rush',
            onclick: () => {
                App.displayPopup(`Stop the pointer at the perfect time!`, tutorialDisplayTime, () => Activities.barTimingGame());
                return false;
            }
        },
    ], backFn);
}

/**
 * open_works_list - List of available jobs
 * Stand work and office work
 */
export function open_works_list() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    const backFn = () => {
        App.handlers.open_activity_list(true);
    };

    return App.displayList([
        {
            name: `stand work`,
            onclick: () => {
                Activities.standWork();
            }
        },
        {
            name: 'office work',
            onclick: () => {
                Activities.officeWork();
            }
        },
    ], backFn);
}

/**
 * open_devil_town_activity_list - Devil Town activities list
 * @param {boolean} noIndexReset - If true, don't reset the index
 */
export function open_devil_town_activity_list(noIndexReset) {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    const id = 'devilTown';

    if (!noIndexReset) App.temp[App.handlers.getOutsideActivityId(id)] = 1;

    return Activities.goToActivities({
        activities: [
            {
                name: "Overworld Entrance",
                image: 'resources/img/misc/activity_building_devil_home.png',
                onEnter: () => App.handlers.open_underworld_menu(),
                isHome: true,
            },
            {
                name: "Gathering",
                image: 'resources/img/misc/activity_building_devil_gathering.png',
                onEnter: () => Activities.goToDevilTownGathering(),
                isHome: true,
            },
            {
                name: "Clothing Store",
                image: 'resources/img/misc/activity_building_devil_clothing_store.png',
                onEnter: () => {
                    App.handlers.open_accessory_list({
                        buyMode: true,
                        accessShop: 'devilsTown'
                    });
                    return true;
                },
                skipUnloading: true,
            },
        ],
        floorImage: 'resources/img/misc/devil_walkway_02.png',
        scene: App.scene.devil_town_exterior,
        id,
    });
}

/**
 * open_underworld_menu - Underworld menu
 * Trick or treat, shop, enter underworld
 */
export function open_underworld_menu() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    const CURRENCY_NAME = App.constants.UNDERWORLD_TREAT_CURRENCY;
    const CURRENCY_ICON = App.getFoodCSprite(App.definitions.food[CURRENCY_NAME]?.sprite);

    const TICKETS_PRICE = 50;
    const POTION_PRICE = 200;

    const backFn = () => {
        App.handlers.open_activity_list(true);
    };

    const payWithCustomCurrency = (amt) => {
        const currentAmount = App.pet.inventory.food[CURRENCY_NAME] || 0;
        if (amt > currentAmount) {
            App.displayPopup(`Don't have enough ${CURRENCY_NAME}!`);
            return false;
        }
        App.addNumToObject(App.pet.inventory.food, CURRENCY_NAME, -amt);
        return true;
    };

    const openPurchasableList = (activeIndex) => {
        let sliderInstance;
        const candyAmount = App.pet.inventory.food[CURRENCY_NAME] || 0;

        const foodNames = [
            'life essence',
            'potion of aging up',
            'potion of fulfillment',
            'potion of misbehaving',
            'potion of well behaving',
            'potion of neglect',
            'expression skill potion',
            'logic skill potion',
            'endurance skill potion',
        ];

        const miscItems = [
            {
                name: 'underworld tickets',
                icon: App.getGenericCSprite(1, App.constants.MISC_SPRITESHEET, App.constants.MISC_SPRITESHEET_DIMENSIONS),
                price: TICKETS_PRICE,
                ownedAmount: App.pet.inventory.misc['underworld tickets'],
                onclick: () => {
                    if (payWithCustomCurrency(TICKETS_PRICE)) {
                        App.addNumToObject(App.pet.inventory.misc, 'underworld tickets', 3);
                        openPurchasableList(sliderInstance?.getCurrentIndex());
                        return false;
                    }
                    return true;
                }
            }
        ];

        const itemDefs = [
            ...miscItems,
            ...foodNames.map(name => {
                const item = App.definitions.food[name];
                return {
                    ...item,
                    name,
                    icon: App.getFoodCSprite(item.sprite),
                    price: POTION_PRICE,
                    ownedAmount: App.pet.inventory.food[name],
                    onclick: () => {
                        if (payWithCustomCurrency(POTION_PRICE)) {
                            App.addNumToObject(App.pet.inventory.food, name, 1);
                            openPurchasableList(sliderInstance?.getCurrentIndex());
                            return false;
                        }
                        return true;
                    }
                };
            })
        ];

        const allItems = [
            ...itemDefs,
        ].map(current => {
            return {
                ...current,
                shortName: `<div class="icon">${current.icon}</div> <span class="ellipsis">${current.name?.toUpperCase()}</span>`,
                name: `
                    ${current.icon} 
                    ${current.name?.toUpperCase()} 
                    (x${current.ownedAmount || 0})
                    <b class="flex align-center flex-gap-025 justify-center">
                        ${CURRENCY_ICON} <span>X${current.price || 0}</span> 
                    </b>
                    ${current.isNew ? App.getBadge('new!') : ''}
                `,
            };
        });

        sliderInstance = App.displaySlider(
            allItems,
            activeIndex,
            {
                accept: 'Purchase',
            },
            `
                <div class="flex align-center flex-gap-025">
                    ${CURRENCY_ICON} x${candyAmount}
                </div>
            `
        );

        return sliderInstance;
    };

    return App.displayList([
        {
            name: `Enter Underworld`,
            onclick: () => {
                const ownedTickets = App.pet.inventory.misc['underworld tickets'] || 0;
                const ticketIcon = App.getGenericCSprite(1, App.constants.MISC_SPRITESHEET, App.constants.MISC_SPRITESHEET_DIMENSIONS);
                const ticketSpan = `<div class="flex align-center justify-center flex-gap-1 bold">${ticketIcon} Ticket</div>`;

                if (!ownedTickets) {
                    return App.displayConfirm(`
                        You don't have a 
                        ${ticketSpan}
                        purchase some from the shop using
                        <div class="flex align-center justify-center flex-gap-1 bold">${CURRENCY_ICON} ${CURRENCY_NAME}</div>
                        `,
                        [
                            {
                                name: 'open shop',
                                onclick: () => {
                                    openPurchasableList();
                                }
                            },
                            {
                                name: 'close',
                                class: 'back-btn',
                                onclick: () => { }
                            },
                        ]
                    );
                }

                return App.displayConfirm(`Do you want to enter the Underworld? This will cost you x1 ${ticketSpan}`, [
                    {
                        name: 'yes',
                        onclick: () => {
                            App.closeAllDisplays();
                            App.addNumToObject(App.pet.inventory.misc, 'underworld tickets', -1);
                            App.handlers.open_devil_town_activity_list();
                            App.sendAnalytics('enter_underworld');
                        }
                    },
                    {
                        name: 'no',
                        class: 'back-btn',
                        onclick: () => { }
                    },
                ]);
            }
        },
        {
            name: `Trick or Treat ${App.getBadge(CURRENCY_ICON, 'transparent')}`,
            onclick: () => {
                return App.displayPopup(
                    `Double jump to get all <br> ${CURRENCY_ICON} <br> while avoiding <br> <img src="resources/img/misc/bat_01.png"></img>`,
                    false,
                    () => Activities.trickOrTreatGame(App.handlers.open_underworld_menu)
                );
            }
        },
        {
            name: 'Shop',
            onclick: openPurchasableList,
        },
    ], backFn);
}

/**
 * open_rabbitholes_list - Rabbit Holes list (Homeworld Getaways)
 */
export function open_rabbitholes_list() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;
    const moment = globalThis.moment;

    if (!App.temp.rabbitholeTraveledFriends) App.temp.rabbitholeTraveledFriends = [];

    const backFn = () => {
        App.handlers.open_activity_list(true);
    };

    return App.displayList([
        ...App.definitions.rabbit_hole_activities
            .sort((a, b) => (b.isNew || 0) - (a.isNew || 0))
            .map(hole => ({
                name: `
                    <span class="ellipsis">${hole.name}<span>
                    ${App.getBadge(`${hole.isNew ? 'New!' : ''} <span> <i class="fa-solid fa-clock fa-xs"></i> ${Math.ceil(hole.duration / 1000 / 60)}</span>`, hole.isNew ? false : 'neutral')}
                `,
                onclick: () => {
                    const confirmFn = (otherPet) => {
                        App.displayConfirm(`Are you sure you want to <b>${hole.name}</b>${otherPet ? ` with <i>${otherPet.name}</i>` : ''}? <br><br> ${App.petDefinition.name} will go out for <b>${moment(hole.duration + Date.now()).toNow(true)}</b>`, [
                            {
                                name: 'yes',
                                onclick: () => {
                                    App.pet.stats.current_rabbit_hole = {
                                        name: hole.name,
                                        endTime: Date.now() + hole.duration
                                    };
                                    Activities.goToHomePlanet(otherPet);
                                    App.save();
                                    App.closeAllDisplays();
                                    App.sendAnalytics('rabbit_hole', hole.name);
                                }
                            },
                            {
                                name: 'no',
                                class: 'back-btn',
                                onclick: () => { }
                            },
                        ]);
                    };

                    const dialog = App.displayList([
                        {
                            name: `${hole.name} ${hole.isNew ? App.getBadge('new!') : ''}`,
                            icon: 'lemon',
                            type: 'info',
                        },
                        {
                            name: 'Alone',
                            onclick: () => {
                                confirmFn();
                                return true;
                            }
                        },
                        {
                            name: `With a friend`,
                            onclick: () => {
                                App.handlers.open_friends_list(
                                    (selectedFriend) => {
                                        confirmFn(selectedFriend);
                                    }
                                );
                                return true;
                            }
                        },
                    ], undefined, 'Back');

                    return true;
                }
            })),
        {
            type: 'info',
            name: `${App.petDefinition.name} will visit their home planet to do one of <i>Homeworld Getaway</i> activities`
        },
    ], backFn);
}

// Default export
export default {
    open_activity_list,
    open_school_activity_list,
    open_mall_activity_list,
    open_market_menu,
    open_sell_list,
    open_game_list,
    open_works_list,
    open_devil_town_activity_list,
    open_underworld_menu,
    open_rabbitholes_list,
};
