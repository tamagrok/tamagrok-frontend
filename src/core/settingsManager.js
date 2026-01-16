/**
 * Settings Manager Module
 * Manages application of visual and theme settings
 * Extracted from App.js lines 535-638
 */

/**
 * applySettings - Applies all visual settings
 * Updates theme, screen size, shell, patterns, etc.
 */
export function applySettings() {
    const App = globalThis.App;
    const UI = globalThis.UI;
    const Object2d = globalThis.Object2d;
    const clamp = globalThis.clamp;
    const moment = globalThis.moment;
    const downloadUpscaledCanvasAsImage = globalThis.downloadUpscaledCanvasAsImage;

    const graphicsWrapper = document.querySelector('.graphics-wrapper');

    // fullscreen param
    const isFullscreen = new URLSearchParams(location.search).has('fullscreen');
    if (isFullscreen) graphicsWrapper.classList.add('fullscreen');

    // theme
    if (App.settings.theme) {
        document.body.className = `theme-${App.settings.theme}`;
    }

    // background color
    document.documentElement.style.setProperty(
        '--bg-color',
        App.settings.backgroundColor
    );
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    metaThemeColor?.setAttribute('content', App.settings.backgroundColor);

    // background pattern
    const bgPattern = document.querySelector('.bg-pattern');
    if (bgPattern) {
        if (App.settings.backgroundPattern) {
            UI.show(bgPattern);
            bgPattern.style.background = `url(${App.settings.backgroundPattern})`;
        } else {
            UI.hide(bgPattern);
        }
    }

    // screen / shell size - FORCE 3x
    App.settings.screenSize = 5.0; // Force large size (was 2.8)
    App.settings.shellAdditionalSize = clamp(App.settings.shellAdditionalSize, -0.5, 5);
    App.settings.screenSize = clamp(App.settings.screenSize, 0.6, 5);
    graphicsWrapper.style.transform = `scale(${App.settings.screenSize})`;
    document.querySelector('.dom-shell').style.transform = `scale(${App.settings.screenSize + App.settings.shellAdditionalSize})`;

    // shell
    const domShell = document.querySelector('.dom-shell');
    domShell.style.display = App.settings.displayShell ? '' : 'none';
    domShell.className = `dom-shell shell-shape-${App.settings.shellShape}`;
    document.querySelector('.shell-btn.main').style.display = App.settings.displayShellButtons ? '' : 'none';
    document.querySelector('.shell-btn.right').style.display = App.settings.displayShellButtons ? '' : 'none';
    document.querySelector('.shell-btn.left').style.display = App.settings.displayShellButtons ? '' : 'none';
    document.querySelector('.dom-shell .logo').style.display = App.settings.displayShellLogo ? '' : 'none';

    // classic main menu layout
    applyClassicMainMenuLayout(App, UI, graphicsWrapper);

    // season color overrides
    const currentSeason = App.getSeason();
    const currentSeasonColors = App.getSeasonColor(currentSeason);
    Object2d.setColorOverrides(currentSeasonColors);

    if (App.currentScene) {
        App.reloadScene();
    }

    // screenshot handler
    setupScreenshotHandler(App, UI, moment, downloadUpscaledCanvasAsImage);
}

/**
 * applyClassicMainMenuLayout - Applies classic main menu layout
 */
function applyClassicMainMenuLayout(App, UI, graphicsWrapper) {
    let classicMainMenuContainer = document.querySelector('.classic-main-menu__container');
    classicMainMenuContainer?.remove();
    graphicsWrapper.classList.remove('classic-main-menu');

    if (App.settings.classicMainMenuUI) {
        graphicsWrapper.classList.add('classic-main-menu');
        classicMainMenuContainer = UI.create({
            componentType: 'div',
            className: 'classic-main-menu__container',
            parent: graphicsWrapper,
            parentInsertBefore: true,
            children: App.definitions.main_menu.map(def => {
                return {
                    className: 'classic-main-menu__item click-sound',
                    innerHTML: def.name,
                    onclick: def.onclick
                };
            })
        });

        if (!App.temp.defaultHomeSceneConfig) {
            App.temp.defaultHomeSceneConfig = {
                petY: App.scene.home.petY,
                shadowOffset: App.scene.home.shadowOffset
            };
        }

        App.scene.home.petY = '90%';
        App.scene.home.shadowOffset = -10;
    } else {
        if (App.temp.defaultHomeSceneConfig) {
            App.scene.home.petY = App.temp.defaultHomeSceneConfig.petY;
            App.scene.home.shadowOffset = App.temp.defaultHomeSceneConfig.shadowOffset;
        }
    }
}

/**
 * setupScreenshotHandler - Configures screenshot handler on logo
 */
function setupScreenshotHandler(App, UI, moment, downloadUpscaledCanvasAsImage) {
    document.querySelector('.logo').ondblclick = () => {
        if (App.haveAnyDisplays()) return;
        const overlay = document.querySelector('.screenshot-overlay');
        UI.show(overlay);
        setTimeout(() => UI.hide(overlay), 250);
        App.playSound('resources/sounds/camera_shutter_01.ogg');
        const name = 'Tamaweb_' + moment().format('D-M-YY_h-m-s');
        downloadUpscaledCanvasAsImage(App.drawer.canvas, name, 5);
    };
}

/**
 * setShellBackground - Define o background do shell
 * @param {string} imageUrl - URL da imagem de background
 */
export function setShellBackground(imageUrl) {
    const domShell = document.querySelector('.dom-shell');
    if (imageUrl) {
        domShell.style.backgroundImage = `url(${imageUrl})`;
    } else {
        domShell.style.backgroundImage = '';
    }
}

// Default export
export default {
    applySettings,
    setShellBackground,
};
