/**
 * Dialog Handlers
 * 
 * Handlers for displaying dialogs, letters, newspapers and prompts.
 * Manages UI interactions with visual feedback.
 * 
 * @module ui/handlers/dialogs
 */

import { randomFromArray } from '../../utils/array.js';

/**
 * show_rating_dialog - Shows game rating dialog
 * @returns {Element} Dialog container
 */
export function show_rating_dialog() {
    const App = globalThis.App;

    return App.displayConfirm(
        `If you're enjoying the game, please consider <b>rating it</b> on Itch. Your feedback makes a huge difference and helps us a lot!`,
        [
            {
                link: App.routes.ITCH_REVIEW,
                name: `rate!`,
                onclick: () => {
                    App.sendAnalytics('rate_accept');
                }
            },
            {
                name: `cancel`,
                class: 'back-btn',
                onclick: () => {
                    App.sendAnalytics('rate_decline');
                }
            }
        ]
    );
}

/**
 * show_onboarding - Initial tutorial after egg hatching
 */
export function show_onboarding() {
    const App = globalThis.App;
    const UI = globalThis.UI;

    const screenWrapper = document.querySelector('.screen-wrapper');
    const interval = setInterval(() => {
        if (!App.pet.stats.is_egg) {
            UI.show(document.querySelector('.tap-reminder'));
            const tapReminderRemoveHandler = () => {
                UI.hide(document.querySelector('.tap-reminder'));
                screenWrapper.removeEventListener('click', tapReminderRemoveHandler);
            };
            screenWrapper.addEventListener('click', tapReminderRemoveHandler);
            clearInterval(interval);
        }
    }, 1000);
}

/**
 * show_set_pet_name_dialog - Dialog to set pet name
 * @param {string} text - Prompt text
 */
export function show_set_pet_name_dialog(text = 'Name your new egg:') {
    const App = globalThis.App;

    // Auto-set name to "Little Grok" - no dialog needed
    App.pet.petDefinition.name = 'Little Grok';
    App.save();
    App.displayPopup('Welcome, Little Grok!');
}

/**
 * show_set_username_dialog - Diálogo para definir username
 */
export function show_set_username_dialog() {
    const App = globalThis.App;

    const validate = (username) => {
        if (!username) return false;
        const regex = /^[a-zA-Z0-9]+$/;
        return username.match(regex) !== null;
    };

    App.displayPrompt(`Set your username`, [
        {
            name: 'set',
            onclick: (username) => {
                username = (username || '').toString().toLowerCase();
                if (!validate(username)) return App.displayPopup('Username is not valid. Please use A-Z letters and numbers.');
                if (username.length < 5) return App.displayPopup('Your username cannot have less than 5 characters.');
                if (username.length > 18) return App.displayPopup('Your username cannot have more than 18 characters.');
                App.userName = username;
                App.save();
                App.sendAnalytics('new_user', username);
            }
        }
    ]);
}

/**
 * show_letter - Shows a letter with header and sender
 * @param {Object} options - Letter options
 * @param {string} options.headline - Title
 * @param {string} options.text - Content
 * @param {string} options.sender - Sender
 */
export function show_letter({ headline, text, sender }) {
    const App = globalThis.App;

    const container = App.displayEmpty('letter');
    container.innerHTML = `
    <div class="flex flex-dir-col">
        <h1>${App.getIcon('envelope')}</h1>
        <h1>${headline}</h1>
        <span>${text}</span>
        <footer>${sender}</footer>
        <hr>
        <button style="margin: 10px; margin-top: 10px; flex: 1" class="generic-btn stylized back-btn">Ok</button>
    </div>
    `;
    container.querySelector('.back-btn').onclick = container.close;
}

/**
 * show_newspaper - Shows newspaper with news and events
 * @param {string} headline - Headline (optional, uses random if empty)
 * @param {string} text - News text
 */
export function show_newspaper(headline, text) {
    const App = globalThis.App;

    if (!headline && !text) {
        [headline, text] = randomFromArray(App.definitions.mail.affirmations);
    }

    const salesDaySection = !App.isSalesDay() ? '' : `
        <div>
            <b style="color: orangered;">Discount Day!</b>
            <br>
            Local shops are slashing prices for today only. Don't miss out on huge savings! Check them out and save big!
            <br><br><br>
        </div>
    `;

    const christmasSection = !App.isDuringChristmas() ? '' : `
        <div>
            <b style="color: darkgreen;">Happy Xmas!</b>
            <br>
            DayMail sends you warm holiday wishes and a joyous New Year!
            <br><br>
            <small>
                During xmas, you'll receive 2x rewards from opening mission chests, so don't forget to check them out!
            </small>
            <br><br><br>
        </div>
    `;

    const container = App.displayEmpty('bg-white flex flex-dir-col');
    container.style = `background: repeating-linear-gradient(0deg, white 0px, white 11px, rgb(201, 201, 201) 10px, white 12px) local; backdrop-filter: blur(100px)`;
    container.innerHTML = `
    <img class="width-full" src="resources/img/misc/newspaper_header_01.png"></img>
    <div style="text-align: left;" class="inner-padding">
        ${christmasSection}
        ${salesDaySection}
        <b>${headline}</b>
        <hr style="background: #0000003d; display: none">
        <br><br>
        <span>${text}</span>
        <br>
    </div>
    <button style="margin: 10px; margin-top: 10px; flex: 1" class="generic-btn stylized back-btn news-close">Ok</button>
    <i style="position: absolute;top: 0;right: 0;padding: 10px;border-radius: 100%;width: 10px;height: 10px;display: inline-flex;align-items: center;justify-content: center;color: #000000;cursor: pointer;" class="fa-solid fa-times news-close"></i>
    `;

    [...container.querySelectorAll('.news-close')].forEach(btn => btn.onclick = container.close);
}

// Default export
export default {
    show_rating_dialog,
    show_onboarding,
    show_set_pet_name_dialog,
    show_set_username_dialog,
    show_letter,
    show_newspaper,
};
