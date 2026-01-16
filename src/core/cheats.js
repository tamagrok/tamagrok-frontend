/**
 * Cheats Module
 * Cheat codes and special commands system
 * Extracted from App.js lines 763-961
 */

/**
 * handleInputCode - Processes input codes (cheats and save codes)
 * @param {string} rawCode - Code to process
 */
export function handleInputCode(rawCode) {
    const App = globalThis.App;
    const PetDefinition = globalThis.PetDefinition;
    const Activities = globalThis.Activities;
    const Missions = globalThis.Missions;

    const { addEvent } = App;

    function showAlreadyUsed() {
        App.displayPopup(`You can only use this code once`);
        return false;
    }

    // Decode base64 codes
    if (rawCode.indexOf(App.constants.INPUT_BASE_64) === 0) {
        rawCode = atob(rawCode.replace(App.constants.INPUT_BASE_64, ''));
    }

    let code = rawCode.toString().toUpperCase();
    let codeEventId = `input_code_event_${code}`;

    switch (code) {
        case "ERROR":
            App.displayPopup(`Exec undefinedFunction`);
            undefinedFunction();
            break;

        case "XUZFWQ":
            if (!addEvent(codeEventId, () => {
                App.pet.stats.gold += 250;
            })) return showAlreadyUsed();
            App.displayPopup(`Congratulations! ${App.petDefinition.name} got $250!`, 5000);
            break;

        case "PRNCSS":
            if (!addEvent(codeEventId, () => {
                App.displayPopup(`Success!`, 5000, () => {
                    App.closeAllDisplays();
                    Activities.redecorRoom();
                    App.scene.home.image = App.definitions.room_background.princess.image;
                });
            })) return showAlreadyUsed();
            break;

        case "HESOYAM":
            App.displayPopup(`All you had to do ...`, 5000, () => {
                App.pet.stats.gold += 2500;
                App.pet.stats.current_care = App.pet.stats.max_care;
                App.pet.stats.current_health = App.pet.stats.max_health;
            });
            break;

        case "UXTW77":
            if (!addEvent(codeEventId, () => {
                App.displayPopup(`Sorry for the inconvenience, here's 250 mission pts and $400!`, 5000, () => {
                    App.pet.stats.gold += 400;
                    Missions.currentPts += 250;
                });
            })) return showAlreadyUsed();
            break;

        case "TAMAWEBGIFT":
            if (!addEvent(codeEventId, () => {
                App.displayPopup(`You've redeemed <b>$1000</b>!<br><br> Thanks for playing!`, 5000, () => {
                    App.pet.stats.gold += 1000;
                });
            })) return showAlreadyUsed();
            break;

        // Update specific codes
        case "HPPYXMAS":
        case "SANTA":
        case "FLAGS":
            if (!addEvent(codeEventId, () => {
                const goldAmount = 200, missionPtsAmount = 50;
                App.pet.stats.gold += goldAmount;
                Missions.currentPts += missionPtsAmount;
                App.displayPopup(`You've redeemed <b>$${goldAmount}</b>, <b>${missionPtsAmount} Mission pts</b>!`, 4000);
            })) return showAlreadyUsed();
            break;

        case "JINIINTHEBOTTLE":
            if (!addEvent(codeEventId, () => {
                const goldAmount = 3000, missionPtsAmount = 500;
                App.pet.stats.gold += goldAmount;
                Missions.currentPts += missionPtsAmount;
                App.displayPopup(`You've redeemed <b>$${goldAmount}</b>, <b>${missionPtsAmount} Mission pts</b>!`, 4000);
            })) return showAlreadyUsed();
            break;

        case "DISCORD5K":
            if (!addEvent(codeEventId, () => {
                const goldAmount = 5000, missionPtsAmount = 500;
                App.pet.stats.gold += goldAmount;
                Missions.currentPts += missionPtsAmount;
                App.displayPopup(`You've redeemed <b>$${goldAmount}</b>, <b>${missionPtsAmount} Mission pts</b>!`, 4000);
            })) return showAlreadyUsed();
            break;

        default:
            handleAdvancedCommands(rawCode);
    }
}

/**
 * handleAdvancedCommands - Processes advanced commands (save codes, setchar, etc)
 * @param {string} rawCode - Raw code to process
 */
function handleAdvancedCommands(rawCode) {
    const App = globalThis.App;
    const PetDefinition = globalThis.PetDefinition;
    const Activities = globalThis.Activities;

    const showInvalidError = () => {
        App.displayPopup(`Invalid code`);
    };

    const command = /(\S+?) *: *(.+)/g.exec(rawCode);
    if (!command) {
        showInvalidError();
        return;
    }

    const [, commandType, commandPayload] = command;

    switch (commandType) {
        case 'save':
            processSaveCode(commandPayload);
            break;

        case 'setchar':
            processSetCharCommand(commandPayload);
            break;

        case 'settester':
            App.settings.isTester = commandPayload === '1';
            App.save();
            App.displayPopup(`Set tester: ${App.settings.isTester}`, 1000, () => window.location.reload());
            break;

        case 'activity:reckoning':
            Activities.reckoning(true);
            break;

        default:
            showInvalidError();
    }
}

/**
 * processSaveCode - Processes imported save code
 * @param {string} commandPayload - Save payload
 */
function processSaveCode(commandPayload) {
    const App = globalThis.App;
    const PetDefinition = globalThis.PetDefinition;

    try {
        const b64 = decodeURIComponent(atob(commandPayload.replace(':endsave', '')));
        const json = JSON.parse(b64);

        if (!json.pet || typeof json.pet !== 'object') {
            throw 'error';
        }

        const petDef = json.pet;
        const def = new PetDefinition().loadStats(petDef);

        App.displayConfirm(`Are you trying to load <div style="font-weight: bold">${def.getCSprite()} ${def.name}?</div>`, [
            {
                name: 'yes',
                onclick: () => {
                    showSaveLoadOptions(def, json);
                }
            },
            {
                name: 'no',
                class: 'back-btn',
                onclick: () => { }
            },
        ]);
    } catch (e) {
        console.error(e);
        return App.displayPopup('Character code is corrupted');
    }
}

/**
 * showSaveLoadOptions - Shows save loading options
 * @param {PetDefinition} def - Pet definition
 * @param {object} json - Save data
 */
function showSaveLoadOptions(def, json) {
    const App = globalThis.App;

    App.displayConfirm(`What do you want to do with ${def.name}?`, [
        {
            name: 'as active pet',
            onclick: () => {
                confirmActivePetLoad(def, json);
                return true;
            }
        },
        {
            _ignore: json.user_id === App.userId,
            name: 'add friend',
            onclick: () => {
                App.petDefinition.addFriend(def);
                App.closeAllDisplays();
                return App.displayPopup(`${def.name} was added to the friends list!`, 3000);
            }
        },
        {
            name: 'cancel',
            class: 'back-btn',
            onclick: () => { }
        }
    ]);
}

/**
 * confirmActivePetLoad - Confirms loading as active pet
 * @param {PetDefinition} def - Pet definition
 * @param {object} json - Save data
 */
function confirmActivePetLoad(def, json) {
    const App = globalThis.App;

    App.displayConfirm(`Are you sure? This will <b>remove</b> your current pet`, [
        {
            name: 'yes',
            onclick: () => {
                App.displayPopup('Loading...', App.INF);
                App.loadFromJson(json, () => {
                    App.displayPopup(`${def.name} is now your pet!`, App.INF);
                    setTimeout(() => {
                        location.reload();
                    }, 3000);
                });
            }
        },
        {
            name: 'no',
            onclick: () => { }
        },
    ]);
}

/**
 * processSetCharCommand - Processes setchar command
 * @param {string} spriteId - Sprite ID
 */
function processSetCharCommand(spriteId) {
    const App = globalThis.App;
    const PetDefinition = globalThis.PetDefinition;

    const sprite = PetDefinition.generateFullCSprite(spriteId);
    App.displayConfirm(`Are you sure you want to change your pet's sprite to ${sprite}?`, [
        {
            name: 'yes',
            onclick: () => {
                App.petDefinition.sprite = spriteId;
                App.save();
                window.location.reload();
            }
        },
        {
            name: 'no',
            onclick: () => { }
        }
    ]);
}

/**
 * getEncodedInputCode - Encodes an input code in base64
 * @param {string} code - Code to encode
 * @returns {string} Encoded code
 */
export function getEncodedInputCode(code) {
    const App = globalThis.App;
    const encoded = `${App.constants.INPUT_BASE_64}${btoa(code)}`;
    return encoded;
}

// Default export
export default {
    handleInputCode,
    getEncodedInputCode,
};
