/**
 * Encounters Module
 * Manages random events and encounters in the game
 * Extracted from App.js lines 1889-1976
 */

/**
 * _queueEventKeys - Queue of registered events
 */
const _queueEventKeys = {};

/**
 * queueEvent - Adds event to execution queue
 * Executes when game is in appropriate state
 * @param {Function} payloadFn - Function to execute
 * @param {string} eventKey - Unique event key
 * @returns {boolean} false if event is already in queue
 */
export function queueEvent(payloadFn, eventKey) {
    const App = globalThis.App;

    if (eventKey === undefined) eventKey = App.time + Math.random();

    if (_queueEventKeys[eventKey]) {
        return false;
    }
    _queueEventKeys[eventKey] = true;

    const checkForDecentTime = () => {
        if (
            App.pet.isDuringScriptedState() ||
            App.haveAnyDisplays() ||
            App.pet.stats.is_egg ||
            App.pet.stats.is_dead ||
            App.pet.stats.is_at_parents ||
            App.currentScene !== App.scene.home
        )
            return;

        App.unregisterOnDrawEvent(checkForDecentTime);
        payloadFn?.();
        delete _queueEventKeys[eventKey];
    };
    App.registerOnDrawEvent(checkForDecentTime);
}

/**
 * runRandomEncounters - Runs random encounters
 * Checks conditions and triggers events like school, mail, etc
 */
export function runRandomEncounters() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;
    const PetDefinition = globalThis.PetDefinition;
    const moment = globalThis.moment;
    const random = globalThis.random;

    if (
        App.pet.stats.is_egg ||
        App.pet.stats.is_at_parents ||
        App.pet.stats.is_at_vacation ||
        App.pet.stats.is_dead
    ) return;

    // school invite
    if (
        App.petDefinition.lifeStage >= PetDefinition.LIFE_STAGE.child &&
        App.petDefinition.lifeStage <= PetDefinition.LIFE_STAGE.teen &&
        !App.pet.stats.has_received_school_invite
    ) {
        App.pet.stats.has_received_school_invite = true;
        setTimeout(() => {
            queueEvent(() => {
                Activities.getMail({
                    onEndFn: () => {
                        App.handlers.show_letter({
                            headline: 'Official School Invitation',
                            text: `Dear ${App.userName},<br>${App.petDefinition.name} is now old enough to start school.<br><br>Please make sure they show up to their classes every day, no skipping!`,
                            sender: 'School Administration'
                        });
                    },
                    noSceneSwitch: true
                });
            });
        }, random(1000, 2000));
        return;
    }

    // newspaper delivery
    const newspaperDeliveryMs = App.getRecord('newspaper_delivery_ms') || 0;
    const shouldDeliver = moment().startOf('day').diff(moment(newspaperDeliveryMs), 'days') > 0;
    if (shouldDeliver && !App.pet.stats.is_sleeping) {
        setTimeout(() => {
            queueEvent(() => {
                Activities.getMail();
                const nextMs = Date.now();
                App.addRecord('newspaper_delivery_ms', nextMs, true);
            });
        }, random(1000, 2000));
        return;
    }

    // revived encounter
    if (App.pet.stats.is_revived_once && random(0, 1300) === 13) {
        return Activities.reckoning();
    }

    // entity encounter
    const encounterChance = App.pet.stats.is_revived_once
        ? random(0, 128)
        : random(0, 256);
    if (encounterChance === 1) {
        return Activities.encounter();
    }

    // getting robbed
    if (random(0, 100) <= 10 && App.pet.stats.is_sleeping && App.sky.name === 'night') {
        return Activities.getRobbed();
    }
}

// Default export
export default {
    queueEvent,
    runRandomEncounters,
    _queueEventKeys,
};
