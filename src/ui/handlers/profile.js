/**
 * Profile Handlers
 * 
 * Handlers for stats, profile, achievements, collection and family tree.
 * 
 * @module ui/handlers/profile
 */

/**
 * open_stats - Opens pet stats panel
 * Tabs: basic stats and skills/care rating
 */
export function open_stats() {
    const App = globalThis.App;
    const UI = globalThis.UI;

    const getCareRatingIcons = (current = App.pet.stats.current_care, max = App.pet.stats.max_care, sizePx) => {
        return new Array(max).fill('').map((_, i) => {
            const style = i >= current ? 'opacity: 0.5; filter:grayscale();' : 'filter:hue-rotate(310deg);';
            const finalStyle = `${style} ${sizePx ? `width: ${sizePx}px;` : ''}`;
            return `<img style="margin-top: 2px; ${finalStyle}" src="resources/img/misc/star_01.png"></img>`;
        }).join(' ');
    };

    const list = UI.genericListContainer();
    const content = UI.empty();
    content.innerHTML = `
    <div class="tabs">
        <div class="tab-titles">
            <div for="tab-1" class="tab-title">${App.getIcon('bar-chart', true)}</div>
            <div for="tab-2" class="tab-title">${App.getIcon('star', true)}</div>
        </div>
        <div class="tab-contents">
            <div id="tab-1" class="tab">
                <div class="tab-content">
                    <div class="inner-padding b-radius-10 flex-gap-2 flex flex-dir-col m mt-6">
                        <div class="relative flex flex-dir-row align-center flex-gap-1">
                            <div class="stats-label">Money</div>
                            <b class="outlined-icon flex flex-center" style="width: 18px;">${App.getIcon('special:gold', true)}</b> 
                            <b>$${App.pet.stats.gold}</b>
                        </div>
                        <div class="relative flex flex-dir-row align-center flex-gap-1">
                            <div class="stats-label">Hunger</div>
                            <b class="outlined-icon flex flex-center" style="width: 18px;">${App.getIcon('special:food', true)}</b> 
                            ${App.createProgressbar(App.pet.stats.current_hunger / App.pet.stats.max_hunger * 100).node.outerHTML}
                        </div>
                        <div class="relative flex flex-dir-row align-center flex-gap-1">
                            <div class="stats-label">Fun</div>
                            <b class="outlined-icon flex flex-center" style="width: 18px;">${App.getIcon('special:fun', true)}</b> 
                            ${App.createProgressbar(App.pet.stats.current_fun / App.pet.stats.max_fun * 100).node.outerHTML}
                        </div>
                        <div class="relative flex flex-dir-row align-center flex-gap-1">
                            <div class="stats-label">Sleep</div>
                            <b class="outlined-icon flex flex-center" style="width: 18px;">${App.getIcon('special:sleep', true)}</b> 
                            ${App.createProgressbar(App.pet.stats.current_sleep / App.pet.stats.max_sleep * 100).node.outerHTML}
                        </div>
                        <div class="relative flex flex-dir-row align-center flex-gap-1">
                            <div class="stats-label">Discipline</div>
                            <b class="outlined-icon flex flex-center" style="width: 18px;">${App.getIcon('special:discipline', true)}</b> 
                            ${App.createProgressbar(App.pet.stats.current_discipline / App.pet.stats.max_discipline * 100).node.outerHTML}
                        </div>
                    </div>
                </div>
            </div>
            <div id="tab-2" class="tab">
                <div class="tab-content">
                    <div class="inner-padding b-radius-10 flex-gap-2 flex flex-dir-col m mt-6">
                        <div class="relative flex flex-dir-row align-center flex-gap-1">
                            <div class="stats-label">Expression</div>
                            <b class="outlined-icon flex flex-center" style="width: 18px;">${App.getIcon('special:expression', true)}</b> 
                            ${App.createProgressbar(App.pet.stats.current_expression / 100 * 100).node.outerHTML}
                        </div>
                        <div class="relative flex flex-dir-row align-center flex-gap-1">
                            <div class="stats-label">Logic</div>
                            <b class="outlined-icon flex flex-center" style="width: 18px;">${App.getIcon('special:logic', true)}</b> 
                            ${App.createProgressbar(App.pet.stats.current_logic / 100 * 100).node.outerHTML}
                        </div>
                        <div class="relative flex flex-dir-row align-center flex-gap-1">
                            <div class="stats-label">Endurance</div>
                            <b class="outlined-icon flex flex-center" style="width: 18px;">${App.getIcon('special:endurance', true)}</b> 
                            ${App.createProgressbar(App.pet.stats.current_endurance / 100 * 100).node.outerHTML}
                        </div>
                        <div class="flex-between align-center">
                            <b>CARE:</b> <div style="display: inline-flex; gap: 1px">${getCareRatingIcons()}</div>
                        </div>
                    </div>
                    <div class="inner-padding b-radius-10 uppercase list-text surface-stylized ${!App.settings.skillsAffectingEvolution ? 'hidden' : ''}">
                        <small>
                            <i class="fa-solid fa-info-circle"></i>
                            High enough skills will override care ratings above 1 when evolving.
                            <hr>
                            <div>
                                <span class="flex-between items-center no-width-children"> ${App.getIcon('special:endurance')}➜ ${getCareRatingIcons(1, undefined, 16)} </span>
                                <span class="flex-between items-center no-width-children"> ${App.getIcon('special:logic')}➜ ${getCareRatingIcons(2, undefined, 16)} </span>
                                <span class="flex-between items-center no-width-children"> ${App.getIcon('special:expression')}➜ ${getCareRatingIcons(3, undefined, 16)} </span>
                            </div>
                        </small>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;
    App.initTab(content);
    list.appendChild(content);
}

/**
 * open_profile - Opens pet profile screen
 * Shows traits, play time and UID
 */
export function open_profile() {
    const App = globalThis.App;
    const UI = globalThis.UI;
    const moment = globalThis.moment;
    const PetDefinition = globalThis.PetDefinition;

    const petTraitIcons = [
        {
            title: 'Potty-trained',
            img: 'resources/img/misc/poop.png',
            condition: App.pet.stats.is_potty_trained
        },
        {
            title: 'Revived',
            img: 'resources/img/misc/ghost_02.png',
            condition: App.pet.stats.is_revived_once
        },
        {
            title: 'Immortal',
            img: 'resources/img/misc/infinity_01.png',
            condition: App.pet.stats.is_ghost
        }
    ];

    const playTimeDuration = moment.duration(App.playTime);

    const list = UI.genericListContainer();
    const content = UI.empty('flex flex-dir-col flex-1');
    content.innerHTML = `
        <div class="flex-center flex-1 flex flex-gap-05 inner-padding surface-stylized height-auto relative">
            ${App.petDefinition.getCSprite(true)}
            <b>
                <span>${App.settings.genderedPets ? App.getIcon(App.pet.stats.gender, true) : ''} ${App.petDefinition.name} </span>
                <br>
                <small>${App.petDefinition.getLifeStageLabel()} - gen ${App.petDefinition.family.length + 1}</small>
            </b>
            ${App.pet.stats.is_ghost ?
            `
                <b>
                    ${App.pet.stats.is_ghost === PetDefinition.GHOST_TYPE.angel ? App.constants.SPANS.angel : ''}
                    ${App.pet.stats.is_ghost === PetDefinition.GHOST_TYPE.devil ? App.constants.SPANS.monster : ''}
                </b>
                ` : ''
        }
            <span>
                Born ${moment(App.petDefinition.birthday).fromNow()}
            </span>
            <div class="pet-trait-icons-container">
            ${petTraitIcons.map(icon => {
            return `<div onclick="App.displayPopup('<small>trait:</small> <br> <b>${icon.title}</b> <small>(${icon.condition ? 'active' : 'inactive'})</small>')" title="${icon.title}" class="pet-trait-icon ${!icon.condition ? 'disabled' : ''}">
                    <img src="${icon.img}"></img>
                </div>`;
        }).join('')}
            </div>
        </div>
        <div class="user-id surface-stylized inner-padding text-transform-none">
            <div class="flex flex-dir-col">
                <small>play time:</small>
                <span>${Math.floor(playTimeDuration.asHours())} hours and ${playTimeDuration.minutes()} minutes</span>
            </div>
        </div>
        ${App.getUidUI()}
    `;

    list.appendChild(content);
}

/**
 * open_character_collection - Opens unlocked characters collection
 */
export function open_character_collection() {
    const App = globalThis.App;
    const UI = globalThis.UI;
    const PetDefinition = globalThis.PetDefinition;

    App.handlers.add_active_pet_to_collection();

    let unlockedCount = 0;
    const allCharacters = [
        ...globalThis.PET_BABY_CHARACTERS,
        ...globalThis.PET_CHILD_CHARACTERS,
        ...globalThis.PET_TEEN_CHARACTERS,
        ...globalThis.PET_ADULT_CHARACTERS,
        ...globalThis.PET_ELDER_CHARACTERS,
    ];

    const charactersDef = allCharacters.map(char => {
        const charCode = PetDefinition.getCharCode(char);
        const isUnlocked = App.getEvent(`${App.constants.CHAR_UNLOCK_PREFIX}_${charCode}`);
        if (isUnlocked) unlockedCount++;
        return {
            componentType: 'div',
            className: `collection__char ${!isUnlocked ? 'locked' : ''}`,
            innerHTML: PetDefinition.generateFullCSprite(char),
            onclick: ({ target }) => {
                if (!App.isTester()) return;
                target.classList.remove('locked');
            },
            ondblclick: () => {
                if (!App.isTester()) return;
                if (confirm('Set this as main character?')) {
                    App.petDefinition.sprite = char;
                    App.save();
                    setTimeout(() => window.location.reload(), 1000);
                }
            }
        };
    });

    const list = UI.genericListContainer(null, `(${unlockedCount}/${allCharacters.length})`);
    const content = UI.empty();
    content.classList.add('collection__container');
    list.appendChild(content);
    charactersDef.forEach(def => UI.create({ ...def, parent: content }));

    App.sendAnalytics('opened_character_collection');
}

/**
 * open_family_tree - Opens pet family tree
 * @param {PetDefinition} petDefinition - Pet definition (optional)
 * @param {boolean} usePastTense - Use past tense
 */
export function open_family_tree(petDefinition, usePastTense) {
    const App = globalThis.App;
    const UI = globalThis.UI;
    const moment = globalThis.moment;
    const PetDefinition = globalThis.PetDefinition;

    if (!petDefinition) petDefinition = App.petDefinition;

    // Populating family tree for the first time (backwards compatibility)
    if (!petDefinition.family.length) {
        const parents = petDefinition.getParents();
        if (parents?.length == 2) {
            petDefinition.family = [parents.map(parent => App.minimalizePetDef(parent))];
        }
    }

    if (!petDefinition.family.length && !usePastTense) {
        return App.displayPopup(`${petDefinition.name} is the pioneer of the family!<br> come back when your family has grown!`);
    }

    const list = UI.genericListContainer();
    const content = UI.empty();

    const oldestAncestor = petDefinition.family.length ? petDefinition.family[0][0] : petDefinition;

    const infoPanelContent =
        usePastTense
            ? `
                This family began on
                <br>
                <b>${moment(oldestAncestor.birthday).format('MMMM DD YYYY')}</b>
                <br>
                and ran for
                <br>
                <b>${petDefinition.family.length + 1} generations</b>
            `
            : `
                This family has been running for
                <br>
                <b>${petDefinition.family.length + 1} generations</b>
                <br>
                since
                <br>
                <b>${moment(oldestAncestor.birthday).fromNow()}</b>
            `;

    content.innerHTML = `
        <div class="b-radius-10 m surface-stylized flex-center height-auto inner-padding">
            ${petDefinition.family.map((partners, i) => {
        const [a, b] = partners;

        return `
                        <div class="family-tree__partners-container">
                            <div class="family-tree__gen-badge">${i + 1}</div>

                            <div class="family-tree__member-container">
                                ${PetDefinition.generateFullCSprite(b.sprite, null, PetDefinition.getSpriteClassName(b))}
                                <small>${b.name}</small>
                            </div>

                            <div class="family-tree__vertical-line"></div>  

                            <div class="family-tree__member-container">
                                ${PetDefinition.generateFullCSprite(a.sprite, null, PetDefinition.getSpriteClassName(a))}
                                <small>${a.name}</small>
                            </div>
                        </div>
                        <div class="family-tree__horizontal-line"></div>
                    `;
    }).join('')
        }
            <div style="margin-left: 76px" class="family-tree__member-container">
                ${petDefinition.getFullCSprite()}
                <small>${petDefinition.name}</small>
            </div>
        </div>

        <div class="b-radius-10 m surface-stylized height-auto inner-padding">
            ${infoPanelContent}
        </div>
    `;

    list.appendChild(content);
    App.sendAnalytics('opened_family_tree');
}

/**
 * open_stats_menu - Opens pet information menu
 * Links to stats, profile, family tree, collection
 */
export function open_stats_menu() {
    const App = globalThis.App;
    const PetDefinition = globalThis.PetDefinition;

    App.displayList([
        {
            name: 'stats',
            onclick: () => {
                App.handlers.open_stats();
                return true;
            }
        },
        {
            name: 'profile',
            onclick: () => {
                if (!App.userName) {
                    App.handlers.show_set_username_dialog();
                    return true;
                }
                App.handlers.open_profile();
                return true;
            }
        },
        {
            name: `family tree`,
            onclick: () => {
                App.handlers.open_family_tree();
                return true;
            }
        },
        {
            name: `collection`,
            onclick: () => {
                App.handlers.open_character_collection();
                return true;
            }
        },
        {
            name: App.settings.genderedPets ? 'set name/gender' : 'set nickname',
            onclick: () => {
                const prompt = App.settings.genderedPets ? 'Enter Name and Gender:' : 'Enter a new name for your pet:';
                App.handlers.show_set_pet_name_dialog(prompt);
                return true;
            }
        },
        {
            _disable: !App.petDefinition.deceasedPredecessors?.length,
            name: `past generations`,
            onclick: () => {
                const generations =
                    App.petDefinition.deceasedPredecessors
                        .map(def => {
                            const petDefinition = new PetDefinition(def);
                            return {
                                name: `${petDefinition.getCSprite()} ${petDefinition.name}`,
                                onclick: () => {
                                    App.handlers.open_family_tree(petDefinition, true);
                                    return true;
                                }
                            };
                        });
                App.displayList([
                    {
                        name: 'Select the generation',
                        type: 'text'
                    },
                    ...generations
                ]);
                return true;
            }
        },
    ], null, 'Information');
}

/**
 * open_active_buffs - Opens active buffs list
 * @param {string} type - Buff type to filter (optional)
 * @returns {Element} Buffs list
 */
export function open_active_buffs(type) {
    const App = globalThis.App;

    if (typeof type !== 'string') type = null;

    const activeBuffs = Object.values(App.definitions.gameplay_buffs)
        .filter(buff => type ? buff.type === type : true)
        .filter(buff => App.isGameplayBuffActive(buff.key));

    const buffsUI = activeBuffs
        .map(buff => App.getGameplayBuffUI(buff))
        .join('<hr>');

    return App.displayList([
        {
            name: activeBuffs.length ? buffsUI : App.getEmptyStateUI(`No ${type ?? 'active'} buffs`),
            type: 'text',
        },
        {
            name: 'You can get buffs by adopting animals in the backyard!',
            type: 'info',
        }
    ]);
}

// Default export
export default {
    open_stats,
    open_profile,
    open_character_collection,
    open_family_tree,
    open_stats_menu,
    open_active_buffs,
};
