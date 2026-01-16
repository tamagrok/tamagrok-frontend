/**
 * Controls Components
 * 
 * Components for gameplay control and interaction.
 * 
 * @module ui/components/controls
 */

/**
 * toggleGameplayControls - Enables/disables gameplay controls
 * @param {boolean} state - State (true = enabled)
 * @param {Function} onclick - Callback de clique override
 */
export function toggleGameplayControls(state, onclick) {
    const App = globalThis.App;

    App.disableGameplayControls = !state;
    App.gameplayControlsOverwrite = onclick;

    if (App.disableGameplayControls && !onclick) {
        App.drawer.canvas.style.cursor = 'not-allowed';
    } else {
        App.drawer.canvas.style.cursor = 'pointer';
    }

    if (App.settings.classicMainMenuUI) {
        if (state) document.querySelector('.classic-main-menu__container').classList.remove('disabled');
        else document.querySelector('.classic-main-menu__container').classList.add('disabled');
    }

    return;
}

/**
 * getGameplayControlsState - Gets current controls state
 * @returns {Object} { state, onclick }
 */
export function getGameplayControlsState() {
    const App = globalThis.App;

    return {
        state: !App.disableGameplayControls,
        onclick: App.gameplayControlsOverwrite,
    };
}

/**
 * initSound - Initializes sound system and click events
 */
export function initSound() {
    const App = globalThis.App;
    const UI = globalThis.UI;
    const AudioChannel = globalThis.AudioChannel;
    const SOUNDS = globalThis.SOUNDS;

    // audio channel
    try {
        App.audioChannel = new AudioChannel({
            preloadList: SOUNDS
        });
    } catch (e) { }

    // button click event
    const clickSoundClassNames = ['click-sound', 'list-item', 'tab-title'];
    const backSoundClassNames = ['back-btn', 'back-sound'];

    document.addEventListener('click', (e) => {
        // sfx
        if (clickSoundClassNames.some(n => e.target.classList.contains(n)) ||
            e.target.nodeName.toLowerCase() === 'button' ||
            e.target.parentElement?.nodeName.toLowerCase() === 'button') {
            App.vibrate();
            if (backSoundClassNames.some(n => e.target.classList.contains(n)) ||
                e.target.textContent.toLowerCase() == 'back')
                App.playSound(`resources/sounds/ui_click_02.ogg`, true);
            else
                App.playSound(`resources/sounds/ui_click_01.ogg`, true);
        }

        // menu animation
        if (e.target.classList.contains('back-btn') || e.target.parentElement?.classList.contains('back-btn')) {
            const previousListItem = [...document.querySelectorAll('.screen-wrapper .generic-list-container')].at(-1);
            if (previousListItem) {
                previousListItem.transitionAnim?.();
                [...previousListItem.children].forEach(child => child?._mount?.(child));
            }
            UI.lastClickedButton = null;
        }
    });
}

/**
 * playSound - Reproduz som
 * @param {string} path - Sound file path
 * @param {boolean} force - Forçar reprodução
 */
export function playSound(path, force) {
    const App = globalThis.App;

    if (!App.settings.playSound) return;
    App.audioChannel?.play(path, force);
}

/**
 * playAdvancedSound - Reproduz som avançado com controle
 * @param {Object} config - Audio configuration
 * @returns {Object} { element, stop }
 */
export function playAdvancedSound(config) {
    const App = globalThis.App;
    const clamp = globalThis.clamp || ((v, min, max) => Math.max(min, Math.min(max, v)));

    const audioElement = new Audio();
    Object.keys(config).map(key => audioElement[key] = config[key]);
    audioElement.play();
    audioElement.muted = !App.settings.playSound || !App.settings.playMusic;

    if (config.loopTime) {
        audioElement.addEventListener('timeupdate', () => {
            if (audioElement.currentTime >= config.loopTime) {
                audioElement.currentTime = 0;
                audioElement.play();
            }
        });
    }

    return {
        element: audioElement,
        stop: () => {
            const fadeOutEvent = App.registerOnDrawEvent(() => {
                const volume = audioElement.volume - (0.0005 * App.deltaTime);
                audioElement.volume = clamp(volume, 0, 1);
                if (audioElement.volume <= 0) {
                    audioElement.pause();
                    App.unregisterOnDrawEvent(fadeOutEvent);
                }
            });
        }
    };
}

/**
 * vibrate - Vibra o dispositivo
 * @param {number} dur - Duração em ms
 * @param {boolean} force - Forçar vibração
 */
export function vibrate(dur, force) {
    const App = globalThis.App;

    if (!App.settings.vibrate && !force) return;
    if (!navigator?.vibrate) return;
    navigator?.vibrate(dur || 35);
}

// Default export
export default {
    toggleGameplayControls,
    getGameplayControlsState,
    initSound,
    playSound,
    playAdvancedSound,
    vibrate,
};
