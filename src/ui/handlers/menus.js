/**
 * Menu Handlers
 * 
 * Handlers for main game menus.
 * Manages navigation between different UI sections.
 * 
 * @module ui/handlers/menus
 */

/**
 * open_main_menu - Opens the main menu
 * Grid with gameplay options
 */
export function open_main_menu() {
    const App = globalThis.App;
    const UI = globalThis.UI;

    const runControlOverwrite = () => {
        if (!App.gameplayControlsOverwrite) return;
        App.playSound(`resources/sounds/ui_click_01.ogg`, true);
        App.gameplayControlsOverwrite();
        App.vibrate();
    };

    if (App.disableGameplayControls || App.settings.classicMainMenuUI) {
        runControlOverwrite();
        return;
    }

    UI.lastClickedButton = null;
    App.playSound(`resources/sounds/ui_click_01.ogg`, true);
    App.vibrate();

    if (typeof App.temp.showStoragePersistentBadge === 'undefined') {
        App.temp.showStoragePersistentBadge = !App.isStoragePersistent;
    }

    const settingsBadge = App.temp.showStoragePersistentBadge ? App.getBadge('', 'red circle') : '';
    const renderingMainMenu = App.definitions.main_menu.map(item => {
        if (item.id === 'settings') {
            return {
                ...item,
                name: `${item.name} ${settingsBadge}`,
                onclick: () => {
                    item.onclick();
                    App.temp.showStoragePersistentBadge = false;
                }
            };
        }
        return item;
    });

    App.displayGrid([
        ...renderingMainMenu,
        {
            name: App.getIcon('arrow-left', true),
            class: 'back-sound',
            onclick: () => { }
        }
    ]);
}

/**
 * open_care_menu - Pet care menu
 * Discipline, missions, sleep, garden, etc.
 */
export function open_care_menu() {
    const App = globalThis.App;
    const UI = globalThis.UI;
    const Missions = globalThis.Missions;
    const Activities = globalThis.Activities;
    const PetDefinition = globalThis.PetDefinition;

    const getUnclaimedRewardsBadge = () => {
        return Missions.hasUnclaimedRewards()
            ? App.getBadge('!')
            : '';
    };

    const disciplineEntry = {
        type: 'element',
        class: ' flex flex-dir-col in-list-container flex-gap-05 inner-padding-sm',
        innerHTML: UI.create({
            children: [
                {
                    domType: 'span',
                    innerHTML: `${App.getGenericCSprite(1, 'resources/img/misc/misbehaving_01.png', { cellSize: 9, rows: 1 }, 'x2 opacity-half ml-2 ')} Discipline`,
                },
                {
                    domType: 'div',
                    className: 'flex-between flex-gap-05',
                    children: [
                        {
                            componentType: 'button',
                            style: `color: #229d3c;`,
                            className: 'generic-btn stylized m-0 flex-1 flex-center flex-dir-row',
                            innerHTML: App.getIcon('face-laugh-beam') + App.getIcon('thumbs-up', true),
                            onclick: () => {
                                App.closeAllDisplays();
                                App.pet.praise();
                            }
                        },
                        {
                            componentType: 'button',
                            className: `generic-btn stylized m-0 flex-1 flex-center flex-dir-row ${App.pet.stats.is_misbehaving ? 'attention' : ''}`,
                            style: `color: #e74040;`,
                            innerHTML: App.getIcon('face-angry') + App.getIcon('thumbs-down', true),
                            onclick: () => {
                                App.closeAllDisplays();
                                App.pet.scold();
                                if (App.pet.stats.is_misbehaving) {
                                    App.toggleGameplayControls(false);
                                    setTimeout(() => {
                                        App.toggleGameplayControls(true);
                                        App.handlers.open_care_menu();
                                    }, 2000);
                                }
                            }
                        },
                    ]
                }
            ]
        })
    };

    App.displayList([
        { ...disciplineEntry },
        {
            _mount: (me) => {
                me.innerHTML = `Missions ${getUnclaimedRewardsBadge()}`;
            },
            name: '',
            onclick: () => {
                Missions.openMenu();
                return true;
            }
        },
        {
            name: `sleep ${App.isSleepHour() ? App.getBadge('<div style="margin-left: auto; padding: 2px"> <i class="fa-solid fa-moon"></i> <small>bedtime!</small> </div>', 'night') : ''}`,
            onclick: () => {
                App.handlers.sleep();
            }
        },
        {
            name: `Backyard`,
            onclick: () => {
                Activities.goToGarden();
            }
        },
        {
            name: `Garden`,
            onclick: () => {
                Activities.goToInnerGarden();
            }
        },
        {
            name: `pet`,
            onclick: () => {
                App.displayPopup(`Tap the screen to pet <b>${App.petDefinition.name}</b><br><br>Don't tap for a few seconds to stop petting`, 2800, () => {
                    Activities.pet();
                });
            }
        },
        {
            _ignore: !App.petDefinition.getParents(),
            name: `stay with parents`,
            onclick: () => {
                if ((App.hour < App.constants.PARENT_DAYCARE_START || App.hour >= App.constants.PARENT_DAYCARE_END)) {
                    return App.displayPopup(`You can only leave ${App.petDefinition.name} at their parents house between <b>${App.formatTo12Hours(App.constants.PARENT_DAYCARE_START)}</b> and <b>${App.formatTo12Hours(App.constants.PARENT_DAYCARE_END)}</b>`, 4000);
                }

                App.displayConfirm(`${App.petDefinition.name} will be with their parents, who will look after them from <b>${App.formatTo12Hours(App.constants.PARENT_DAYCARE_START)}</b> to <b>${App.formatTo12Hours(App.constants.PARENT_DAYCARE_END)}</b>, is that ok?`, [
                    {
                        name: 'yes',
                        onclick: () => {
                            App.closeAllDisplays();
                            Activities.stayAtParents();
                            App.save();
                        }
                    },
                    {
                        name: 'no',
                        class: 'back-btn',
                        onclick: () => { }
                    }
                ]);

                return true;
            }
        },
        {
            _disable: !App.pet.stats.current_want.type,
            name: `current want`,
            onclick: () => {
                App.closeAllDisplays();
                App.pet.showCurrentWant(App.settings.showWantName);
            }
        },
    ], null, 'Care');
}

/**
 * open_stuff_menu - Menu de inventário
 * Items, acessórios, móveis, craft
 */
export function open_stuff_menu() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    App.displayList([
        {
            name: `items`,
            onclick: () => {
                App.handlers.open_item_list();
                return true;
            }
        },
        {
            name: `accessories`,
            onclick: () => {
                App.handlers.open_accessory_list();
                return true;
            }
        },
        {
            name: `furniture`,
            onclick: () => {
                if (!App.isRoomFurnishable()) {
                    return App.displayConfirm(`Your room came fully furnished.<br><br>Would you like to remove the default furniture set and customize it?`, [
                        {
                            name: 'yes',
                            onclick: () => {
                                App.closeAllDisplays();
                                Activities.redecorRoom(() => {
                                    App.handlers.open_active_furniture_list();
                                });
                                App.scene.home.image =
                                    App.getFurnishableBackground(App.scene.home.image);
                            }
                        },
                        {
                            name: 'no',
                            onclick: () => { },
                            class: 'back-btn',
                        }
                    ]);
                }
                App.closeAllDisplays();
                App.handlers.open_active_furniture_list();
            }
        },
        {
            name: `craft`,
            onclick: () => {
                App.handlers.open_craftables_list();
                return true;
            }
        }
    ], null, 'Stuff');
}

/**
 * open_bathroom_menu - Menu do banheiro
 * Banho, banheiro, limpeza
 */
export function open_bathroom_menu() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    App.displayList([
        {
            name: 'bathe',
            onclick: () => {
                Activities.bathe();
            }
        },
        {
            name: 'use toilet',
            onclick: () => {
                Activities.poop();
            }
        },
        {
            name: 'clean room',
            onclick: () => {
                App.handlers.clean();
            }
        }
    ], null, 'Cleaning');
}

/**
 * open_credits - Shows game credits
 * @returns {Element} Credits list
 */
export function open_credits() {
    const App = globalThis.App;

    return App.displayList([
        {
            type: 'text',
            name: `<small>developed by</small>
            <br>
            SamanDev
            <small>
                <a href="${App.routes.DISCORD}" target="_blank">discord</a>
                <a href="https://samandev.itch.io" target="_blank">itch</a>
            </small>
            `
        },
        {
            type: 'text',
            name: `<small>art by</small>
                <br>
                <div class="credit-author">
                    <a href="https://samandev.itch.io" target="_blank">
                        SamanDev
                    </a>
                </div>
                <div class="credit-author">
                    <a href="https://sa311.tumblr.com/post/163140958242/about-me" target="_blank">
                        Curlour
                    </a>
                    <small>(eternitchi)</small>
                </div>
                <div class="credit-author">
                    <a href="https://www.tiktok.com/@prion_sigma" target="_blank">
                        Prion Sigma
                    </a>
                </div>
                <div class="credit-author">
                    <a href="https://www.instagram.com/abysmdelirium" target="_blank">
                        abysmDelirium
                    </a>
                </div>
                <div class="credit-author">
                    gawkyToaster
                </div>
                <div class="credit-author">
                    <a href="https://www.artstation.com/pistispixel" target="_blank">
                        Piixel_Nun
                    </a>
                </div>
                <div class="credit-author">
                    <a href="https://bsky.app/profile/teddieursa.bsky.social" target="_blank">
                        Teddie
                    </a>
                </div>
                <div class="credit-author">
                    Thunderputz
                </div>
                <div class="credit-author">
                    <a href="https://vairasmythe.carrd.co/" target="_blank">
                        Vaira Smythe
                    </a>
                </div>
            `
        },
        {
            type: 'text',
            name: `<small>music/sfx by</small>
                <br>
                <div class="credit-author">
                    <a href="https://samandev.itch.io" target="_blank">
                        SamanDev
                    </a>
                </div>
                <div class="credit-author">
                    <a href="https://x.com/Eth_DNautiluss" target="_blank">
                        Eth-D'Nautiluss
                    </a>
                </div>
            `
        },
    ]);
}

// Default export
export default {
    open_main_menu,
    open_care_menu,
    open_stuff_menu,
    open_bathroom_menu,
    open_credits,
};
