/**
 * Analytics Service
 * 
 * Analytics, feedback and error logging management.
 * 
 * @module services/analytics
 */

/**
 * sendAnalytics - Send analytics event
 * @param {string} type - Event type
 * @param {*} value - Event value
 * @param {boolean} force - Force send even in dev
 */
export function sendAnalytics(type, value, force) {
    const App = globalThis.App;
    const VERSION = globalThis.VERSION;
    const rudderanalytics = globalThis.rudderanalytics;

    if (!force && App.ENV !== 'prod') return;

    if (!type) type = 'default';

    rudderanalytics.track(
        type, { value },
    );

    if (App.isOnItch) type += '_itch';
    else if (App.isOnElectronClient) type += '_electron';

    const user = (App.userName ? App.userName + '-' : '') + App.userId;
    const url = `https://docs.google.com/forms/d/e/1FAIpQLSfzl5hhhnV3IAdxuA90ieEaeBAhCY9Bh4s151huzTMeByMwiw/formResponse?usp=pp_url&entry.1384465975=${user}&entry.1653037117=${App.petDefinition?.name || ''}&entry.1322693089=${type}&entry.1403809294=${value || ''}`;

    fetch(url).catch(e => { });
}

/**
 * sendFeedback - Send user feedback
 * @param {string} text - Feedback text
 */
export function sendFeedback(text) {
    const App = globalThis.App;
    const VERSION = globalThis.VERSION;

    if (!text) return;

    const sendingText = `[game:${VERSION}-pl:${App.isOnItch ? 'itch' : 'web'}]: ${text}`;

    const user = (App.userName ? App.userName + '-' : '') + App.userId;
    const url = `https://docs.google.com/forms/d/e/1FAIpQLSenonpIhjHL8BYJbnOHqF2KudJiDciEveJG56BdGsvJ01-rTA/formResponse?usp=pp_url&entry.1753365981=${user}&entry.233513152=${sendingText}`;
    fetch(url).catch(e => { });
}

/**
 * sendErrorLog - Send error log
 * @param {*} error - Error to log
 * @param {boolean} force - Force send
 */
export function sendErrorLog(error, force) {
    const App = globalThis.App;
    const VERSION = globalThis.VERSION;

    if (!force && App.ENV !== 'prod') return;

    if (!error) return;

    if (App.fullTime - App.temp.lastErrorSent < App.constants.ONE_SECOND * 30) {
        return;
    }
    App.temp.lastErrorSent = App.fullTime;

    window?.Sentry?.captureException(error, {
        username: App.userName,
        userId: App.userId,
    });

    const versionInfo = `[game:${VERSION}-pl:${App.isOnItch ? 'itch' : 'web'}]`;
    const user = (App.userName ? App.userName + '-' : '') + App.userId;
    const url = `https://docs.google.com/forms/d/e/1FAIpQLScSloIis4P1yyKQ3imYcaipOk2XS12Qj16ZeM4DicTHi3RSCQ/formResponse?usp=pp_url&entry.1957124188=${user}&entry.1587672397=${`${versionInfo} - ${navigator?.userAgent}`}&entry.36658531=${error}`;
    fetch(url).catch(e => { });
}

// Default export
export default {
    sendAnalytics,
    sendFeedback,
    sendErrorLog,
};
