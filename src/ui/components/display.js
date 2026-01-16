/**
 * Display Components
 * 
 * UI components for displaying lists, grids, sliders,
 * popups, confirmations, prompts, and empty containers.
 * 
 * @module ui/components/display
 */

import { ellipsis, containsHtmlTags } from '../../utils/string.js';

/**
 * displayList - Shows interactive items list
 * @param {Array} listItems - List items
 * @param {Function} backFn - Back function
 * @param {string} backFnTitle - Back button title
 * @returns {HTMLElement} List element
 */
export function displayList(listItems, backFn, backFnTitle) {
    const App = globalThis.App;
    const UI = globalThis.UI;

    const list = UI.genericListContainer(backFn, backFnTitle);
    list._listItems = listItems;

    listItems.forEach((item, i) => {
        if (item._ignore) return;
        if (!item.name) item.name = '';

        let element;
        let defaultClassName;

        switch (item.type) {
            case "empty":
                element = document.createElement('p');
                element.innerHTML = item.name;
                defaultClassName = ``;
                break;
            case "info":
            case "text":
                element = document.createElement('p');
                element.innerHTML = item.name;
                defaultClassName = `inner-padding b-radius-10 uppercase list-text ${item.solid ? 'solid-' : ''}surface-stylized ${item.bold ? 'text-bold' : ''}`;
                if (item.type === 'info') {
                    element.innerHTML = `
                        <small>
                            ${App.getIcon(item.icon || 'info-circle', true)}
                            ${item.name}
                        </small>
                    `;
                }
                break;
            case "separator":
                element = document.createElement('hr');
                defaultClassName = 'content-separator';
                break;
            case 'element':
                element = item.innerHTML;
                defaultClassName = ``;
                break;
            default:
                element = document.createElement(item.link ? 'a' : 'button');
                if (item.link) {
                    element.href = item.link;
                    element.target = '_blank';
                }
                if (item.icon) {
                    item.name = `<i class="fa-solid fa-${item.icon} corner-icon"></i> ${item.name}`;
                }
                if (i == listItems.length - 2) element.className += ' last-btn';
                if (item.name.indexOf('<') == -1 && item.name.indexOf('/') == -1)
                    item.name = ellipsis(item.name, item.ellipsisLength);
                element.innerHTML = item.name;
                element.disabled = item._disable;
                element.style = `--child-index:${Math.min(i, 10) + 1}`;
                element.onclick = () => {
                    UI.lastClickedButton = element;
                    let result = item.onclick(element, list);
                    if (!result) {
                        list.close();
                    }
                };
                defaultClassName = 'generic-btn stylized';
        }

        element.className = defaultClassName + (item.class ? ' ' + item.class : '');

        if (item.style) element.style = item.style;
        if (item.id) element.id = item.id;

        item._mount?.(element);
        element._mount = () => item._mount?.(element);
        list.appendChild(element);
    });

    document.querySelector('.screen-wrapper').appendChild(list);

    return list;
}

/**
 * displayGrid - Shows item grid
 * @param {Array} listItems - Grid items
 * @returns {HTMLElement} Grid element
 */
export function displayGrid(listItems) {
    let list = document.querySelector('.cloneables .generic-grid-container').cloneNode(true);

    list.close = function () {
        list.remove();
    };

    listItems.forEach(item => {
        let button = document.createElement('button');
        button.className = 'grid-item ' + (item.class ? item.class : '');
        button.innerHTML = item.name;
        button.onclick = () => {
            let result = item.onclick(button, list);
            if (!result) {
                list.close();
            }
        };
        list.appendChild(button);
    });

    document.querySelector('.screen-wrapper').appendChild(list);

    return list;
}

/**
 * display2xGrid - Shows 2x item grid
 * @param {Array} listItems - Grid items
 * @returns {HTMLElement} Grid element
 */
export function display2xGrid(listItems) {
    const list = document.querySelector('.cloneables .generic-grid-container').cloneNode(true);
    list.classList.add('flex-wrap', 'flex-gap-1');

    list.close = function () {
        list.remove();
    };

    listItems.forEach(item => {
        let button = document.createElement('button');
        button.className = 'grid-item-2x generic-btn stylized ' + (item.class ? item.class : '');
        button.innerHTML = item.name;
        button.onclick = () => {
            let result = item.onclick(button, list);
            if (!result) {
                list.close();
            }
        };
        list.appendChild(button);
    });

    document.querySelector('.screen-wrapper').appendChild(list);

    return list;
}

/**
 * displaySlider - Shows slider with navigation
 * @param {Array} listItems - Slider items
 * @param {number} activeIndex - Active index
 * @param {Object} options - Options (accept, cancel, onCancel)
 * @param {string} additionalText - Additional text
 * @returns {HTMLElement} Slider element
 */
export function displaySlider(listItems, activeIndex, options, additionalText) {
    const App = globalThis.App;

    const hasIndexMenu = listItems.some(item => item?.shortName);

    let list = document.querySelector('.cloneables .generic-slider-container').cloneNode(true);

    if (activeIndex !== 0 && !activeIndex) {
        list.classList.add('menu-animation');
    }

    let maxIndex = listItems.length,
        currentIndex = Math.min(activeIndex, listItems.length - 1) || 0,
        contentElement = list.querySelector('.content'),
        acceptBtn = list.querySelector('#accept-btn'),
        cancelBtn = list.querySelector('#cancel-btn');

    list.close = function () {
        list.remove();
    };

    cancelBtn.innerHTML = options?.cancel || '<i class="fa-solid fa-arrow-left"></i>';
    acceptBtn.innerHTML = options?.accept || 'Accept';
    const defaultAcceptButtonLabel = acceptBtn.innerHTML;

    list.getCurrentIndex = () => currentIndex;

    cancelBtn.onclick = () => {
        options?.onCancel?.();
        list.close();
    };

    const changeIndex = (diff = 0, asAbsoluteIndex) => {
        currentIndex += diff;
        if (currentIndex >= maxIndex) currentIndex = 0;
        else if (currentIndex < 0) currentIndex = maxIndex - 1;

        if (asAbsoluteIndex) currentIndex = diff;

        let item = listItems[currentIndex];
        let itemContent = document.createElement('div');
        itemContent.className = 'slider-item' + (item.class ? item.class : '');
        itemContent.innerHTML = item.name;
        itemContent.setAttribute('data-index', currentIndex);
        acceptBtn.innerHTML = item.acceptLabel || defaultAcceptButtonLabel;
        acceptBtn.disabled = item.disabled;
        acceptBtn.onclick = () => {
            let result = item.onclick(itemContent, list);
            if (!result) {
                list.close();
            }
        };

        let animationStart = diff < 0 ? 'slider-item-anim-in-left' : 'slider-item-anim-in-right';
        itemContent.style.animation = `${diff ? animationStart : ''} 0.1s linear forwards`;

        contentElement.innerHTML = '';
        contentElement.appendChild(itemContent);
    };

    const displayItemsList = () => {
        App.displayList(listItems?.map((item, index) => ({
            _disable: item.disabled,
            name: item.shortName,
            class: (index === currentIndex) ? 'active' : '',
            onclick: () => {
                changeIndex(index, true);
            }
        })), null, 'Back');
    };

    list.querySelector('.slide-left').onclick = () => {
        contentElement.querySelector('.slider-item').style.animation = 'slider-item-anim-out-right 0.1s linear forwards';
        setTimeout(() => changeIndex(-1), 150);
    };
    list.querySelector('.slide-right').onclick = () => {
        contentElement.querySelector('.slider-item').style.animation = 'slider-item-anim-out-left 0.1s linear forwards';
        setTimeout(() => changeIndex(1), 150);
    };

    if (additionalText) {
        list.querySelector('.top-slot.left').innerHTML = additionalText;
    } else list.querySelector('.top-slot.left').remove();

    if (hasIndexMenu) {
        const rightSlot = list.querySelector('.top-slot.right');
        rightSlot.innerHTML = `<div class="pointer-events-none">${App.getIcon('list', true)}</div>`;
        rightSlot.classList.add('cursor-pointer', 'click-sound');
        rightSlot.onclick = displayItemsList;
    } else list.querySelector('.top-slot.right').remove();

    if (maxIndex === 1) {
        list.querySelector('.slide-left').classList.add('disabled');
        list.querySelector('.slide-right').classList.add('disabled');
    }

    changeIndex();

    document.querySelector('.screen-wrapper').appendChild(list);

    return list;
}

/**
 * displayMessageBubble - Shows message bubble
 * @param {string} content - Message content
 * @param {string} icon - Optional icon
 * @returns {HTMLElement} Bubble element
 */
export function displayMessageBubble(content, icon = '') {
    const App = globalThis.App;
    const UI = globalThis.UI;

    let splitContent = content;
    if (!containsHtmlTags(content)) {
        splitContent = content.split('')
            .map((letter, index) => `<span style="animation-delay: ${index * 0.05}s">${letter}</span>`)
            .join('');
    }
    const display = App.displayEmpty('bg-transparent pointer-events-none');
    display.close = () => {
        UI.fadeOut(display.querySelector('.message-bubble'));
        setTimeout(() => display.remove(), 1000);
    };

    const iconContent = !icon ? '' : `<div class="message-bubble_icon">${icon}</div>`;

    display.innerHTML = `<div class="message-bubble">${iconContent}${splitContent}</div>`;
    display.classList.remove('display');
    return display;
}

/**
 * displayPopup - Shows temporary popup
 * @param {string} content - Popup content
 * @param {number} ms - Duration in milliseconds
 * @param {Function} onEndFn - Callback on close
 * @param {boolean} isReveal - If it's a reveal
 * @returns {HTMLElement} Popup element
 */
export function displayPopup(content, ms, onEndFn, isReveal) {
    const UI = globalThis.UI;

    let popup = document.querySelector('.cloneables .generic-list-container').cloneNode(true);
    popup.classList.add('popup');
    if (isReveal) popup.classList.add('revealing');
    popup.innerHTML = `
        <div class="uppercase flex-center">
            <div class="inner-padding b-radius-10 surface-stylized">
                ${content}
            </div>
        </div>
    `;
    popup.style['z-index'] = 3;
    popup.style['background'] = 'var(--background-c)';
    popup.close = () => {
        popup.remove();
        if (onEndFn) {
            onEndFn();
        }
    };
    UI.attachScrollableIndicator(popup);
    setTimeout(() => {
        popup.close();
    }, ms || 2000);
    document.querySelector('.screen-wrapper').appendChild(popup);
    return popup;
}

/**
 * displayConfirm - Shows confirmation dialog
 * @param {string} text - Confirmation text
 * @param {Array} buttons - Action buttons
 * @returns {HTMLElement} Dialog element
 */
export function displayConfirm(text, buttons) {
    const UI = globalThis.UI;

    let list = document.querySelector('.cloneables .generic-list-container').cloneNode(true);
    list.classList.add('confirm', 'inline-flex-between');
    list.innerHTML = `
        <div class="uppercase flex-center flex-1 height-auto">
            <div class="inner-padding b-radius-10 surface-stylized">
                ${text}
            </div>
        </div>
        <div class="buttons-container"></div>
    `;
    list.style['z-index'] = 3;
    list.style['background'] = 'var(--background-d)';

    list.close = function () {
        list.remove();
    };
    UI.attachScrollableIndicator(list);

    const btnContainer = list.querySelector('.buttons-container');
    buttons.forEach(def => {
        if (def._ignore) return;

        const btn = document.createElement(def.link ? 'a' : 'button');
        if (def.link) {
            btn.href = def.link;
            btn.target = '_blank';
        }
        btn.innerHTML = def.name;
        btn.className = `generic-btn stylized ${def.class || ''}`;
        btn.disabled = def._disable;
        if (def.name == 'back') btn.className += ' back-btn';
        btn.onclick = () => {
            if (!def.onclick()) list.close();
        };
        btnContainer.appendChild(btn);
    });

    document.querySelector('.screen-wrapper').appendChild(list);
    return list;
}

/**
 * displayPrompt - Shows prompt with input
 * @param {string} text - Prompt text
 * @param {Array} buttons - Action buttons
 * @param {string} defaultValue - Default value
 * @returns {HTMLElement} Prompt element
 */
export function displayPrompt(text, buttons, defaultValue) {
    const UI = globalThis.UI;

    let list = document.querySelector('.cloneables .generic-list-container').cloneNode(true);
    list.classList.add('prompt');
    list.innerHTML = `
        <div class="uppercase flex-center">
            <div class="inner-padding b-radius-10 surface-stylized">
                ${text}
            </div>
        </div>
        <div class="buttons-container"></div>
    `;
    list.style['z-index'] = 3;

    list.close = function () {
        list.remove();
    };
    UI.attachScrollableIndicator(list);

    const btnContainer = list.querySelector('.buttons-container');

    let input = document.createElement('input');
    input.setAttribute('spellcheck', false);
    if (defaultValue !== undefined) input.value = defaultValue;

    list.insertBefore(input, btnContainer);

    buttons.forEach(def => {
        if (def._ignore) return;

        const btn = document.createElement('button');
        btn.innerHTML = def.name;
        btn.className = `generic-btn stylized ${def.class || ''}`;
        btn.onclick = () => {
            if (!def.onclick(input.value)) list.close();
        };
        btnContainer.appendChild(btn);
    });

    document.querySelector('.screen-wrapper').appendChild(list);
    input.focus();
    return list;
}

/**
 * displayEmpty - Shows empty container
 * @param {string} addClass - Additional classes
 * @returns {HTMLElement} Empty element
 */
export function displayEmpty(addClass) {
    let display = document.querySelector('.cloneables .generic-empty-container').cloneNode(true);
    if (addClass) display.className += ' ' + addClass;
    document.querySelector('.screen-wrapper').appendChild(display);
    display.close = function () {
        display.remove();
    };
    return display;
}

/**
 * displayUiModal - Shows UI modal
 * @param {string} content - Modal content
 */
export function displayUiModal(content) {
    let modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = content;
    document.body.appendChild(modal);
}

/**
 * closeAllDisplays - Fecha todos os displays abertos
 */
export function closeAllDisplays() {
    [...document.querySelectorAll('.display')].forEach(display => {
        if (!display.closest('.cloneables')) {
            if (display.close) display.close();
            else display.remove();
        }
    });
}

/**
 * haveAnyDisplays - Checks if there are open displays
 * @returns {boolean} True if there are open displays
 */
export function haveAnyDisplays() {
    return !![...document.querySelectorAll('.screen-wrapper .display')].length;
}

// Default export
export default {
    displayList,
    displayGrid,
    display2xGrid,
    displaySlider,
    displayMessageBubble,
    displayPopup,
    displayConfirm,
    displayPrompt,
    displayEmpty,
    displayUiModal,
    closeAllDisplays,
    haveAnyDisplays,
};
