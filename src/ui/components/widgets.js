/**
 * Widget Components
 * 
 * Smaller UI components: progressbar, stepper, tabs, badge.
 * 
 * @module ui/components/widgets
 */

import { clamp } from '../../utils/math.js';

/**
 * createProgressbar - Creates colored progress bar
 * @param {number} percent - Percentage (0-100)
 * @returns {Object} { node, setPercent }
 */
export function createProgressbar(percent) {
    let progressbar = document.querySelector('.cloneables .progressbar').cloneNode(true);

    let rod = progressbar.querySelector('.progressbar-rod');
    let background = progressbar.querySelector('.progressbar-background');

    let colors = {
        green: ['#04E762', '#93C48B'],
        red: ['#ED254E', '#ED254E'],
        yellow: ['#FDBA70', '#FF8300']
    };

    function setPercent(percent) {
        rod.style.width = `${percent}%`;

        let colorSet = colors.green;
        if (percent < 30) colorSet = colors.red;
        else if (percent < 60) colorSet = colors.yellow;

        let rodColor = `linear-gradient(90deg, ${colorSet[0]}, ${colorSet[1]})`;
        rod.style.background = rodColor;

        background.style.background = `repeating-linear-gradient(90deg, ${colorSet[1]} 5px, ${colorSet[1]} 7px, transparent 6px, transparent 10px)`;
    }

    setPercent(percent);

    return {
        node: progressbar,
        setPercent
    };
}

/**
 * createStepper - Creates step indicator
 * @param {number} maxSteps - Total steps
 * @param {number} currentStep - Current step
 * @returns {Object} { node }
 */
export function createStepper(maxSteps, currentStep) {
    const element = document.createElement('div');
    element.className = 'stepper';
    element.innerHTML = `
        ${new Array(maxSteps)
            .fill(undefined)
            .map((_, i) => `
            <div 
                class="stepper__step ${i + 1 <= currentStep ? "active" : ""}"
            >
                <span class="stepper__text">
                <i class="fa fa-solid fa-check"></i>
                </span>
            </div>
        `).join('\n')
        }
    `;

    return { node: element };
}

/**
 * initTab - Initializes tab system
 * @param {HTMLElement} element - Tab container element
 */
export function initTab(element) {
    const tabs = element.querySelector('.tabs');
    if (!tabs) return;
    const tabTitles = [...element.querySelectorAll('.tab-title')];
    const tabContents = [...element.querySelectorAll('.tab')];
    tabTitles.forEach(tabTitle => {
        const forWhichElement = tabTitle.getAttribute('for');
        const correspondingContent = tabContents.find(t => t.id === forWhichElement);
        tabTitle.onclick = () => {
            [...tabTitles, ...tabContents].forEach(e => e.classList.remove('active'));
            tabTitle.classList.add('active');
            correspondingContent.classList.add('active');
        };
    });
    tabTitles.at(0).click();
}

/**
 * getBadge - Creates notification badge
 * @param {string} text - Badge text
 * @param {string} color - Badge color
 * @param {string} expirationDate - Optional expiration date
 * @returns {string} HTML do badge
 */
export function getBadge(text, color, expirationDate) {
    const moment = globalThis.moment;

    if (!text && text !== '') text = 'new!';
    if (!color) color = 'red';

    if (expirationDate) {
        if (moment(expirationDate).isBefore(moment())) return '';
    }

    return `<span class="badge ${color}">${text}</span>`;
}

// Default export
export default {
    createProgressbar,
    createStepper,
    initTab,
    getBadge,
};
