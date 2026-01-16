/**
 * Navigation Handlers
 * 
 * Handlers for navigation and scene transitions.
 * Manages pet movement to different locations.
 * 
 * @module ui/handlers/navigation
 */

/**
 * go_to_home - Returns the pet home
 * Sets targetX for movement animation
 */
export function go_to_home() {
    const App = globalThis.App;
    const handlers = App.handlers;

    App.temp[handlers.getOutsideActivityId()] = 1;
    App.pet.x = '0%';
    App.pet.targetX = 50;
}

/**
 * go_to_park - Takes the pet to the park
 * @param {Function} callback - Callback after arrival
 */
export function go_to_park() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    Activities.goToPark(false, () => App.handlers.open_activity_list(true));
}

/**
 * go_to_clinic - Takes the pet to the clinic/hospital
 */
export function go_to_clinic() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    Activities.goToClinic(() => App.handlers.open_activity_list(true));
}

/**
 * go_to_school - Takes the pet to school
 */
export function go_to_school() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;

    Activities.goToSchool(() => App.handlers.open_activity_list(true));
}

/**
 * show_attended_school_limit_message - Shows class attendance limit message
 * @returns {Promise} Popup promise
 */
export function show_attended_school_limit_message() {
    const App = globalThis.App;
    const moment = globalThis.moment;

    const formattedResetTime = moment(App.constants.SCHOOL.resetTime).format('h:mmA');
    return App.displayPopup(
        `<b>${App.petDefinition.name}</b> has attended all of their classes today!<br><br>Come back tomorrow after <b>${formattedResetTime}</b>`,
        4000
    );
}

/**
 * getOutsideActivityId - Generates unique ID for outside activities
 * @param {string} id - Optional identifier
 * @returns {string} Formatted ID
 */
export function getOutsideActivityId(id = 'default') {
    return `_outsideActivity_${id}`;
}

// Default export with all navigation handlers
export default {
    go_to_home,
    go_to_park,
    go_to_clinic,
    go_to_school,
    show_attended_school_limit_message,
    getOutsideActivityId,
};
