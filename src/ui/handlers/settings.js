/**
 * Settings Handlers
 * 
 * Massive handler for game settings menu.
 * Includes gameplay settings, system settings, shell settings, mods.
 * 
 * @module ui/handlers/settings
 */

import { clamp } from '../../utils/math.js';
import { downscaleImage } from '../../utils/image.js';

/**
 * open_settings - Opens complete settings menu
 * Sections: save, mods, gameplay, system, shell, reset
 */
export function open_settings() {
    const App = globalThis.App;
    const UI = globalThis.UI;
    const VERSION = globalThis.VERSION;

    const ignoreFirstDivider = !(App.deferredInstallPrompt || !App.isOnItch);

    const settings = App.displayList([
        // Emergency backup warning
        {
            _ignore: App.isStoragePersistent,
            name: `
                <span>
                    <b class="blink" style="color: red;">Your save data is at risk.</b><br> Your browser may <b>delete</b> it unexpectedly.
                </span>
                <div class="flex flex-dir-col mt-2">
                    <button id="emergency-backup" class="generic-btn stylized primary solid"> ${App.getIcon('download')} Backup </button>
                </div>
            `,
            type: 'info',
            _mount: (e) => {
                e.querySelector('#emergency-backup').onclick = (evt) => {
                    App.exportSaveCode();
                    App.isStoragePersistent = true;
                    evt.target.innerHTML = `${App.getIcon('check')} Exported!`;
                };
            }
        },
        // Dev tools (tester only)
        {
            _ignore: !App.isTester(),
            name: `<span style="color:red;">devtools</span> ${App.getBadge('debug', 'neutral')}`,
            onclick: () => {
                return App.displayList([
                    {
                        name: 'eventshistory',
                        onclick: () => {
                            const ui = UI.genericListContainer();
                            const content = UI.empty();
                            ui.appendChild(content);
                            content.innerHTML = JSON.stringify(App.gameEventsHistory, null, 2);
                            App.displayPopup('array? ' + Array.isArray(App.gameEventsHistory));
                            return true;
                        }
                    },
                    {
                        name: 'user',
                        onclick: () => {
                            const ui = UI.genericListContainer();
                            const content = UI.empty();
                            ui.appendChild(content);
                            content.innerHTML = `${navigator.userAgent}`;
                            return true;
                        }
                    },
                ]);
            }
        },
        // Manual save
        {
            name: `
                ${App.getIcon('floppy-disk')} 
                <span class="flex flex-dir-col pointer-events-none">
                    <span>Manual Save</span>
                    <small style="font-size: x-small">auto-saves every ${App.constants.AUTO_SAVE_INTERVAL_SECS} secs</small> 
                </span>
                `,
            onclick: (me) => {
                App.save();
                me.disabled = true;
                me.querySelector('span').textContent = 'Saved!';
                return true;
            }
        },
        // Install PWA
        {
            _ignore: !App.deferredInstallPrompt,
            name: 'install app',
            onclick: () => {
                App.installAsPWA();
                return true;
            },
        },
        // Mods section
        {
            name: `mods`,
            onclick: () => openModsMenu(),
        },
        { type: 'separator', _ignore: ignoreFirstDivider },
        // Gameplay settings
        {
            name: `gameplay settings`,
            onclick: () => openGameplaySettings(),
        },
        // System settings
        {
            name: `system settings ${App.getBadge()}`,
            onclick: () => openSystemSettings(),
        },
        // Theme
        {
            name: `Change Theme`,
            onclick: () => openThemeSelector(),
        },
        // Shell settings
        {
            name: `Shell Settings ${App.getBadge()}`,
            onclick: () => openShellSettings(),
        },
        // Input code
        {
            name: 'input code',
            onclick: () => {
                App.displayPrompt(`Enter code:`, [
                    {
                        name: 'set',
                        onclick: (value) => {
                            App.handleInputCode(value);
                            return false;
                        }
                    },
                    { name: 'cancel', class: 'back-btn', onclick: () => { } },
                ]);
                return true;
            }
        },
        { type: 'separator' },
        // Reset pet data
        {
            name: 'reset pet data',
            onclick: () => openResetPetDataDialog(),
        },
        // Factory reset
        {
            name: 'factory reset',
            onclick: () => openFactoryResetDialog(),
        },
        { type: 'separator' },
        // Credits
        {
            name: 'credits',
            onclick: () => App.handlers.open_credits(),
        },
        // Feedback
        {
            name: `send feedback`,
            onclick: () => {
                return App.displayPrompt(`what would you like to to be added in the next update?`, [
                    {
                        name: 'send',
                        onclick: (data) => {
                            if (!data) return true;
                            App.displayPopup(`<b>Suggestion sent!</b><br> thanks for participating!`, 4000);
                            App.sendFeedback(data);
                        },
                    },
                    {
                        name: 'cancel',
                        class: 'back-btn',
                        onclick: () => { },
                    }
                ]);
            }
        },
        // Rate
        {
            name: `<b>rate us!</b>`,
            onclick: () => App.handlers.show_rating_dialog()
        },
        // Changelog
        {
            link: App.routes.BLOG,
            name: `<b>see changelog</b>`,
            onclick: () => {
                App.sendAnalytics('go_to_blog');
                return true;
            },
        },
        // Discord
        {
            link: App.routes.DISCORD,
            name: '<b>join <span style="color:#7289da;text-shadow:none;">discord</span></b>',
            onclick: () => true,
        },
        { type: 'separator' },
        // Version
        {
            _disable: true,
            name: `Version ${VERSION || '???'}`,
            onclick: () => true,
        },
    ], null, 'Settings');
}

/**
 * openModsMenu - Mods sub-menu
 */
function openModsMenu() {
    const App = globalThis.App;

    const display = App.displayList([
        {
            name: `
                <span>
                    Please backup your save before installing mods.
                </span>
                <div class="flex flex-dir-col mt-2">
                    <button id="emergency-backup" class="generic-btn stylized primary solid"> ${App.getIcon('download')} Backup </button>
                </div>
            `,
            type: 'info',
            _mount: (e) => {
                e.querySelector('#emergency-backup').onclick = (evt) => {
                    App.exportSaveCode();
                    evt.target.innerHTML = `${App.getIcon('check')} Exported!`;
                };
            }
        },
        {
            name: '<label class="custom-file-upload"><input id="mod-file" type="file"></input>+ Add mod</label>',
            onclick: () => true,
        },
        {
            name: `active mods (${App.mods.length})`,
            onclick: () => {
                if (!App.mods.length) return App.displayPopup('No mods installed');
                App.displayList(
                    App.mods.map((modInfo) => ({
                        name: modInfo.name,
                        onclick: () => {
                            App.displayList([
                                {
                                    name: `${modInfo.name} <br> <small style="font-size: small">by ${modInfo.author}</small>`,
                                    type: 'text', solid: true, bold: true,
                                },
                                {
                                    _ignore: !modInfo.description,
                                    name: modInfo.description,
                                    type: 'text',
                                },
                                {
                                    name: 'uninstall',
                                    onclick: () => {
                                        App.displayConfirm(`Are you sure you want to uninstall <b>${modInfo.name}</b>?`, [
                                            {
                                                name: 'yes',
                                                onclick: () => {
                                                    App.mods.splice(App.mods.indexOf(modInfo), 1);
                                                    App.save();
                                                    App.sendAnalytics('mod_uninstall', modInfo.name);
                                                    App.displayPopup(`<b>${modInfo.name}</b> uninstalled successfully, refreshing...`, null, () => location.reload());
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
                                }
                            ]);
                            return true;
                        }
                    }))
                );
                return true;
            }
        },
        {
            name: 'installing / uninstalling mods will refresh the game.',
            type: 'info'
        },
    ]);

    App.handleFileLoad(display.querySelector('#mod-file'), 'readAsText', (data) => {
        try {
            const json = JSON.parse(data);
            if (!json.name) throw "Invalid";

            const duplicateIndex = App.mods.findIndex(({ id }) => id == json.id);
            if (duplicateIndex != -1) {
                App.mods[duplicateIndex] = json;
                App.sendAnalytics('mod_update', json.name);
                App.displayPopup(`<b>${json.name}</b> updated! <br><br> refreshing...`, 2000, () => location.reload());
            } else {
                App.mods.push(json);
                App.sendAnalytics('mod_install', json.name);
                App.displayPopup(`<b>${json.name}</b> installed! <br><br> refreshing...`, 2000, () => location.reload());
            }
            App.save();
        } catch (e) {
            console.log(e);
            App.displayPopup(`Something went wrong, Invalid package: ${e}`);
        }
    });

    return true;
}

/**
 * openGameplaySettings - Gameplay settings sub-menu
 */
function openGameplaySettings() {
    const App = globalThis.App;
    const UI = globalThis.UI;

    const getStateIcon = (state) => {
        const className = state ? 'option on' : 'option off';
        return `<div class="${className}"></div>`;
    };

    return App.displayList([
        {
            name: `Sleeping Hours`,
            onclick: () => {
                const list = UI.genericListContainer();
                const content = UI.empty();

                content.innerHTML = `
                    <div class="inner-padding b-radius-10 surface-stylized">
                        <div class="inline-flex-between width-full items-center">
                            <button id="subtract" class="generic-btn stylized primary solid"> <i class="fa-solid fa-minus"></i> </button>
                            <div style="font-size: medium">
                                <b id="amount">${App.settings.sleepingHoursOffset}</b>
                            </div>
                            <button id="add" class="generic-btn stylized"> <i class="fa-solid fa-plus"></i> </button>
                        </div>
                    </div>
                    <div id="info" class="inner-padding b-radius-10 solid-surface-stylized">
                    </div>
                `;

                const amount = content.querySelector('#amount');
                const info = content.querySelector('#info');

                const updateUI = () => {
                    amount.textContent = App.settings.sleepingHoursOffset;
                    const startTime = App.constants.SLEEP_START + App.settings.sleepingHoursOffset;
                    const endTime = App.constants.SLEEP_END + App.settings.sleepingHoursOffset;
                    const rangeStyle = `display: flex;justify-content: space-between;`;
                    info.innerHTML = `
                        sleeping
                        <br>
                        <b> 
                            <div style="${rangeStyle}">
                                from <div>${App.clampWithin24HourFormat(startTime)}:00</div>
                            </div>
                            <div style="${rangeStyle}">
                                to <div>${App.clampWithin24HourFormat(endTime)}:00</div>
                            </div>
                        </b>
                    `;
                };

                const updateOffset = (amt) => {
                    App.settings.sleepingHoursOffset = clamp(
                        App.settings.sleepingHoursOffset + amt,
                        -24,
                        24
                    );
                    updateUI();
                    App.applySky();
                };

                content.querySelector('#add').onclick = () => updateOffset(1);
                content.querySelector('#subtract').onclick = () => updateOffset(-1);
                updateUI();

                list.appendChild(content);
                return true;
            }
        },
        {
            _mount: (e) => e.innerHTML = `${getStateIcon(App.settings.automaticAging)} Auto aging: <i>${App.settings.automaticAging ? 'On' : 'Off'}</i>`,
            onclick: (e) => {
                if (!App.settings.automaticAging) {
                    App.displayConfirm(`Are you sure? This will make your pets automatically age up after a certain amount of time`, [
                        {
                            name: 'yes',
                            onclick: () => {
                                App.settings.automaticAging = true;
                                App.displayPopup(`Automatic aging turned on`);
                                e._mount();
                                App.save();
                            }
                        },
                        {
                            name: 'no',
                            class: 'back-btn',
                            onclick: () => { }
                        }
                    ]);
                } else {
                    App.settings.automaticAging = false;
                    App.displayPopup(`Automatic aging turned off`);
                    App.save();
                }
                e._mount();
                return true;
            }
        },
        {
            _mount: (e) => e.innerHTML = `${getStateIcon(App.settings.showWantName)} show want name: <i>${App.settings.showWantName ? 'On' : 'Off'}</i>`,
            onclick: (item) => {
                App.settings.showWantName = !App.settings.showWantName;
                App.applySettings();
                item._mount();
                return true;
            }
        },
        {
            _mount: (e) => e.innerHTML = `${getStateIcon(App.settings.genderedPets)} gendered pets: <i>${App.settings.genderedPets ? 'On' : 'Off'}</i>`,
            onclick: (item) => {
                App.settings.genderedPets = !App.settings.genderedPets;
                item._mount();
                return true;
            }
        },
        {
            _mount: (e) => e.innerHTML = `
            ${getStateIcon(App.settings.skillsAffectingEvolution)} 
            <div class="overflow-hidden flex">
                <div class="marquee">
                    skills affecting evolution: <i>${App.settings.skillsAffectingEvolution ? 'On' : 'Off'}</i>
                </div>
            </div>
            `,
            onclick: (item) => {
                App.settings.skillsAffectingEvolution = !App.settings.skillsAffectingEvolution;
                item._mount();
                return true;
            }
        },
    ]);
}

/**
 * openSystemSettings - System settings sub-menu
 */
function openSystemSettings() {
    const App = globalThis.App;

    App.displayList([
        {
            name: `sound fx: <i>${App.settings.playSound ? 'on' : 'off'}</i>`,
            onclick: (item) => {
                App.settings.playSound = !App.settings.playSound;
                item.innerHTML = `sound fx: <i>${App.settings.playSound ? 'on' : 'off'}</i>`;
                return true;
            }
        },
        {
            _mount: (e) => e.innerHTML = `bg music: <i>${App.settings.playMusic ? 'on' : 'off'}</i>`,
            onclick: (item) => {
                App.settings.playMusic = !App.settings.playMusic;
                item._mount();
                return true;
            }
        },
        {
            name: `vibration: <i>${App.settings.vibrate ? 'on' : 'off'}</i>`,
            onclick: (item) => {
                App.settings.vibrate = !App.settings.vibrate;
                item.innerHTML = `vibration: <i>${App.settings.vibrate ? 'on' : 'off'}</i>`;
                return true;
            }
        },
        {
            _mount: (e) => e.innerHTML = `classic menu: <i>${App.settings.classicMainMenuUI ? 'on' : 'off'}</i>`,
            onclick: (item) => {
                App.settings.classicMainMenuUI = !App.settings.classicMainMenuUI;
                item._mount();
                App.applySettings();
                return true;
            }
        },
        {
            name: `back color`,
            onclick: () => {
                App.displayList([
                    {
                        name: `<input type="color" value="${App.settings.backgroundColor}" id="background-color-picker"></input>`,
                        onclick: () => true,
                    },
                    {
                        name: 'apply',
                        onclick: () => {
                            let colorPicker = document.querySelector('#background-color-picker');
                            App.settings.backgroundColor = colorPicker.value;
                            App.applySettings();
                            return true;
                        }
                    },
                    {
                        name: 'reset',
                        onclick: () => {
                            let colorPicker = document.querySelector('#background-color-picker');
                            colorPicker.value = '#FFDEAD';
                            App.settings.backgroundColor = colorPicker.value;
                            App.applySettings();
                            return true;
                        }
                    }
                ]);
                return true;
            }
        },
        {
            _mount: (btn) => {
                const hasNew = App.definitions.background_pattern.some((entry) => {
                    const isUnlocked = entry.unlockKey ? App.getRecord(entry.unlockKey) : true;
                    return entry.isNew && isUnlocked;
                });
                btn.innerHTML = `back pattern ${hasNew ? App.getBadge('new!') : ''}`;
            },
            onclick: () => {
                App.handlers.open_background_pattern_list();
                return true;
            }
        },
        {
            name: '+ view size',
            onclick: () => {
                App.settings.screenSize += 0.1;
                App.applySettings();
                return true;
            }
        },
        {
            name: '- view size',
            onclick: () => {
                App.settings.screenSize -= 0.1;
                App.applySettings();
                return true;
            }
        },
        {
            name: 'reset view size',
            onclick: () => {
                App.settings.screenSize = 1;
                App.applySettings();
                return true;
            }
        },
    ]);
    return true;
}

/**
 * openThemeSelector - Theme selector
 */
function openThemeSelector() {
    const App = globalThis.App;
    const newThemes = [];

    return App.displayList(
        [...App.definitions.themes].sort((a, b) => newThemes.includes(b) - newThemes.includes(a)).map(themeName => ({
            name: `${themeName.replace('color ', '')} ${newThemes.includes(themeName) ? App.getBadge('new!') : ''}`,
            onclick: () => {
                App.settings.theme = themeName;
                App.applySettings();
                return true;
            }
        }))
    );
}

/**
 * openShellSettings - Shell settings sub-menu
 */
function openShellSettings() {
    const App = globalThis.App;

    App.displayList([
        {
            _mount: (e) => e.innerHTML = `display shell: <i>${App.settings.displayShell ? App.getIcon('eye') : App.getIcon('eye-slash')}</i>`,
            onclick: (item) => {
                App.settings.displayShell = !App.settings.displayShell;
                App.applySettings();
                item._mount();
                return true;
            }
        },
        {
            _mount: (e) => e.innerHTML = `shell button: <i>${App.settings.displayShellButtons ? App.getIcon('eye') : App.getIcon('eye-slash')}</i>`,
            onclick: (item) => {
                App.settings.displayShellButtons = !App.settings.displayShellButtons;
                App.applySettings();
                item._mount();
                return true;
            }
        },
        {
            _mount: (e) => e.innerHTML = `shell logo: <i>${App.settings.displayShellLogo ? App.getIcon('eye') : App.getIcon('eye-slash')}</i>`,
            onclick: (item) => {
                App.settings.displayShellLogo = !App.settings.displayShellLogo;
                App.applySettings();
                item._mount();
                return true;
            }
        },
        {
            name: `+ shell size`,
            onclick: () => {
                App.settings.shellAdditionalSize += 0.1;
                App.applySettings();
                return true;
            }
        },
        {
            name: `- shell size`,
            onclick: () => {
                App.settings.shellAdditionalSize -= 0.1;
                App.applySettings();
                return true;
            }
        },
        {
            name: `reset shell size`,
            onclick: () => {
                App.settings.shellAdditionalSize = 0;
                App.applySettings();
                return true;
            }
        },
        {
            _mount: (e) => e.innerHTML = `shell shape: <i>${App.settings.shellShape}</i>`,
            onclick: (item) => {
                App.settings.shellShape++;
                if (App.settings.shellShape > App.constants.MAX_SHELL_SHAPES) {
                    App.settings.shellShape = 1;
                }
                App.applySettings();
                item._mount();
                return true;
            }
        },
        {
            _mount: (e) => {
                const hasNew = App.definitions.shell_background.some((entry) => {
                    const isUnlocked = entry.unlockKey ? App.getRecord(entry.unlockKey) : true;
                    return entry.isNew && isUnlocked;
                });
                e.innerHTML = `change shell ${hasNew ? App.getBadge('new!') : ''}`;
            },
            onclick: () => {
                App.handlers.open_shell_background_list();
                return true;
            }
        },
        {
            name: 'custom shell',
            onclick: () => {
                let display = App.displayList([
                    {
                        name: `<label class="custom-file-upload"><input id="shell-image-file" type="file"></input>Browse</label>`,
                        onclick: () => true,
                    },
                    {
                        name: 'enter url',
                        onclick: () => {
                            App.displayPrompt(`Enter URL:`, [
                                {
                                    name: 'set',
                                    onclick: (url) => {
                                        let res = App.setShellBackground(url);
                                        if (res) App.displayPopup('Shell background set');
                                        return true;
                                    }
                                },
                                { name: 'cancel', class: 'back-btn', onclick: () => { } },
                            ]);
                            return true;
                        }
                    },
                    {
                        _ignore: !App.isTester,
                        name: 'from clipboard',
                        onclick: async () => {
                            try {
                                const clipboardItems = await navigator.clipboard.read();
                                const item = clipboardItems[0];
                                const type = item.types[0];
                                const blob = await item.getType(type);

                                const reader = new FileReader();
                                reader.onload = (event) => {
                                    App.setShellBackground(event.target.result);
                                };
                                reader.readAsDataURL(blob);
                            } catch (e) {
                                console.error(e);
                            }
                        }
                    }
                ]);

                App.handleFileLoad(display.querySelector('#shell-image-file'), 'readAsDataURL', async (data) => {
                    const downscaledData = await downscaleImage(data, 768, 768, 0.5);
                    let res = App.setShellBackground(downscaledData);
                    if (res) App.displayPopup('Shell background set');
                    return true;
                });

                return true;
            }
        },
    ]);

    return true;
}

/**
 * openResetPetDataDialog - Dialog to reset pet data
 */
function openResetPetDataDialog() {
    const App = globalThis.App;

    App.displayConfirm('Are you sure you want to delete your saved pet?', [
        {
            name: 'yes (delete)',
            onclick: async () => {
                App.save();
                App.save = () => { };
                App.displayPopup('resetting...', App.INF);

                window.localStorage?.removeItem('pet');
                window.localStorage?.removeItem('last_time');
                await window.idbKeyval.delMany(['last_time', 'pet']);

                setTimeout(() => {
                    location.reload();
                }, 1000);

                return false;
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

/**
 * openFactoryResetDialog - Dialog for factory reset
 */
function openFactoryResetDialog() {
    const App = globalThis.App;

    App.displayConfirm('Are you sure you want to completely delete your data? this will reset your pets, achievements, online id and everything else!', [
        {
            name: 'yes',
            onclick: () => {
                App.displayConfirm('Are you sure? There is no way to revert this.', [
                    {
                        name: 'yes (delete)',
                        onclick: async () => {
                            App.save = () => { };
                            App.displayPopup('resetting...', App.INF);

                            window.localStorage?.clear();
                            await window.idbKeyval.clear();

                            setTimeout(() => {
                                location.reload();
                            }, 1000);

                            return false;
                        }
                    },
                    {
                        name: 'no',
                        class: 'back-btn',
                        onclick: () => { }
                    }
                ]);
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

// Default export
export default {
    open_settings,
};
