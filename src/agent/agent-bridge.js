/**
 * TamaGROK Agent Bridge
 * Script injected in browser for WebSocket communication with the Agent
 * 
 * This script:
 * 1. Connects to the agent's WebSocket server
 * 2. Sends game state every 2 seconds
 * 3. Receives and executes agent commands
 */

(function () {
    'use strict';

    // Configuration
    const CONFIG = {
        WS_URL: 'ws://localhost:8080',
        STATE_INTERVAL: 15000,     // Send state every 15 seconds (less verbose)
        RECONNECT_DELAY: 5000,     // Try to reconnect after 5 seconds
        DEBUG: true
    };

    let ws = null;
    let stateInterval = null;
    let isConnected = false;

    // Logger
    const log = (msg, data = null) => {
        if (CONFIG.DEBUG) {
            console.log(`[AgentBridge] ${msg}`, data || '');
        }
    };

    // Get complete game state
    function getGameState() {
        if (!globalThis.App?.pet?.stats) {
            return null;
        }

        const stats = globalThis.App.pet.stats;
        const petDef = globalThis.App.petDefinition;

        return {
            timestamp: Date.now(),

            // Stats principais (current values)
            stats: {
                hunger: Math.round(stats.current_hunger),
                sleep: Math.round(stats.current_sleep),
                fun: Math.round(stats.current_fun),
                health: Math.round(stats.current_health),
                bladder: Math.round(stats.current_bladder),
                cleanliness: Math.round(stats.current_cleanliness),
                discipline: Math.round(stats.current_discipline),
                gold: stats.gold || 0,
                death_tick: Math.round(stats.current_death_tick || 100),
            },

            // Max values (para calcular percentuais)
            maxStats: {
                max_hunger: stats.max_hunger || 100,
                max_sleep: stats.max_sleep || 100,
                max_fun: stats.max_fun || 100,
                max_health: stats.max_health || 100,
                max_bladder: stats.max_bladder || 100,
                max_cleanliness: stats.max_cleanliness || 100,
                max_discipline: stats.max_discipline || 100,
                max_death_tick: stats.max_death_tick || 100,
            },

            // Skills
            skills: {
                expression: Math.round(stats.current_expression || 0),
                logic: Math.round(stats.current_logic || 0),
                endurance: Math.round(stats.current_endurance || 0),
            },

            // Flags de estado
            flags: {
                is_sleeping: stats.is_sleeping || false,
                is_egg: stats.is_egg || false,
                is_dead: stats.is_dead || false,
                is_at_parents: stats.is_at_parents || false,
                is_at_vacation: stats.is_at_vacation || false,
                is_misbehaving: stats.is_misbehaving || false,
                is_ghost: stats.is_ghost || false,
                has_poop_out: stats.has_poop_out || false,
                is_potty_trained: stats.is_potty_trained || false,
                is_revived_once: stats.is_revived_once || false,
                has_received_school_invite: stats.has_received_school_invite || false,
                is_agent_action_in_progress: globalThis.App.is_agent_action_in_progress || false,
                is_player_family: stats.is_player_family || false,
                should_care_increase: stats.should_care_increase || false,
            },

            // Rabbit Hole (atividade longa em andamento - trabalho, etc)
            rabbitHole: stats.current_rabbit_hole ? {
                name: stats.current_rabbit_hole.name || null,
                endTime: stats.current_rabbit_hole.endTime || null,
                isActive: !!(stats.current_rabbit_hole.name && stats.current_rabbit_hole.endTime),
            } : null,

            // Social / Friendship
            social: {
                player_friendship: stats.player_friendship || 0,
                friendsCount: petDef?.friends?.length || 0,
            },

            // Cooldowns (to avoid action spam)
            cooldowns: {
                last_time_praise_given: stats.last_time_praise_given || 0,
                last_time_misbehave_attempted: stats.last_time_misbehave_attempted || 0,
                lastSchoolClassLimitReset: stats.lastSchoolClassLimitReset || 0,
            },

            // Food history (to avoid repetition)
            lastEaten: stats.last_eaten || [],

            // Moodlets
            moodlets: getMoodlets(),

            // Current want (pet wants specific item)
            want: getWant(),

            // NEW: Inventory summary
            inventory: getInventorySummary(),

            // Pet info
            pet: {
                name: petDef?.name || 'Unknown',
                lifeStage: petDef?.lifeStage || 0,
                lifeStageLabel: getLifeStageLabel(petDef?.lifeStage),
                sprite: petDef?.sprite || null,
                schoolClassesToday: stats.schoolClassesToday || 0,
                care: stats.current_care || 1,
                gender: petDef?.gender || null,
                age: petDef?.age || 0,  // dias de vida
                used_toilet: stats.used_toilet || 0,
                player_friendship: stats.player_friendship || 0,
            },

            // Game time (internal game time)
            gameHour: globalThis.App.gameHour || 0,

            // Cena atual
            scene: globalThis.App.currentScene?.name || 'home',

            // NEW: Currently open menu (for agent interaction)
            currentMenu: getCurrentMenuState(),
        };
    }

    // NEW: Detect which menu is open and its options
    function getCurrentMenuState() {
        try {
            // Check if any display is open
            const displays = document.querySelectorAll('.display:not(.hidden)');
            if (!displays.length) return null;

            // Verificar tipo de menu (usando classes corretas do CSS)
            // IMPORTANTE: Usar .screen-wrapper para excluir templates em .cloneables
            const confirmContainer = document.querySelector('.screen-wrapper .generic-list-container.confirm:not(.hidden)');
            const listContainer = !confirmContainer ? document.querySelector('.screen-wrapper .generic-list-container:not(.hidden):not(.confirm):not(.popup)') : null;
            const sliderContainer = document.querySelector('.screen-wrapper .generic-slider-container:not(.hidden)');
            const gridContainer = document.querySelector('.screen-wrapper .generic-grid-container:not(.hidden)');

            // Check CONFIRM first (it's a special type of list)
            if (confirmContainer) {
                // Confirmation dialog - buttons in .buttons-container
                const buttons = [];
                confirmContainer.querySelectorAll('.buttons-container button').forEach((btn, index) => {
                    const isDisabled = btn.disabled || btn.classList.contains('disabled');
                    buttons.push({ index, name: btn.textContent?.trim() || `Button ${index}`, disabled: isDisabled });
                });

                // Message is in .surface-stylized inside the confirm
                const message = confirmContainer.querySelector('.surface-stylized')?.textContent?.trim()?.substring(0, 80) || '';

                return {
                    type: 'confirm',
                    message,
                    buttons,
                };
            }

            if (sliderContainer) {
                // SLIDER type menu (food, accessories, items)
                const items = [];
                const sliderItems = sliderContainer.querySelectorAll('.slider-item');
                sliderItems.forEach((item, index) => {
                    const shortName = item.querySelector('.slider-item-short-name')?.textContent?.trim() ||
                        item.querySelector('.ellipsis')?.textContent?.trim() ||
                        `Item ${index}`;
                    const isDisabled = item.classList.contains('disabled');
                    items.push({ index, name: shortName, disabled: isDisabled });
                });

                // If slider is empty, ignore (container may be visible but without items)
                // HTML templates - don't log to avoid console pollution
                if (items.length === 0) {
                    // Template vazio - silenciar
                } else {
                    // Pegar item atual do slider (data-index attribute)
                    const activeItem = sliderContainer.querySelector('.slider-item[data-index]');
                    const currentIndex = activeItem ? parseInt(activeItem.getAttribute('data-index')) : 0;

                    // Check if navigation buttons are enabled
                    const canGoLeft = !sliderContainer.querySelector('.slide-left')?.classList.contains('disabled');
                    const canGoRight = !sliderContainer.querySelector('.slide-right')?.classList.contains('disabled');

                    return {
                        type: 'slider',
                        itemCount: items.length,
                        currentIndex,
                        items: items.slice(0, 10), // First 10 to avoid overloading
                        canAccept: !sliderContainer.querySelector('#accept-btn')?.disabled,
                        canCancel: !!sliderContainer.querySelector('#cancel-btn'),
                        canNavigate: canGoLeft || canGoRight,
                    };
                }
            }

            if (listContainer) {
                // LIST type menu - buttons are .generic-btn.stylized
                const items = [];
                const listItems = listContainer.querySelectorAll('button.generic-btn.stylized');
                listItems.forEach((item, index) => {
                    const text = item.textContent?.trim() || `Item ${index}`;
                    const isDisabled = item.disabled || item.classList.contains('disabled');
                    const isBackBtn = item.classList.contains('back-btn') || item.classList.contains('back-sound');
                    items.push({ index, name: text.substring(0, 40), disabled: isDisabled, isBack: isBackBtn });
                });

                // If list is empty, ignore (container may be visible but without items)
                // HTML templates - don't log to avoid console pollution
                if (items.length === 0) {
                    // Template vazio - silenciar
                } else {
                    // Get menu title (if exists)
                    const titleEl = listContainer.querySelector('.list-title, .surface-stylized:first-child');
                    const title = titleEl?.textContent?.trim()?.substring(0, 20) || 'Menu';

                    return {
                        type: 'list',
                        title,
                        itemCount: items.length,
                        items: items.slice(0, 15), // Primeiros 15
                        canGoBack: items.some(i => i.isBack),
                    };
                }
            }

            if (gridContainer) {
                // GRID type menu (main menu) - buttons are .grid-item
                const items = [];
                const gridItems = gridContainer.querySelectorAll('button.grid-item');
                gridItems.forEach((item, index) => {
                    const text = item.textContent?.trim() || `Item ${index}`;
                    const isDisabled = item.disabled || item.classList.contains('disabled');
                    items.push({ index, name: text.substring(0, 25), disabled: isDisabled });
                });

                // If grid is empty, ignore (container may be visible but without items)
                // HTML templates - don't log to avoid console pollution
                if (items.length === 0) {
                    // Template vazio - silenciar
                } else {
                    return {
                        type: 'grid',
                        itemCount: items.length,
                        items: items.slice(0, 12),
                    };
                }
            }

            return { type: 'unknown', hasDisplay: true };
        } catch (e) {
            return null;
        }
    }

    // Obter moodlets ativos
    function getMoodlets() {
        const pet = globalThis.App?.pet;
        if (!pet?.hasMoodlet) return [];

        const moodlets = [];
        // ALL moodlets that exist in the game
        const checkList = [
            'hungry',       // hunger < 40
            'sleepy',       // sleep < 20
            'bored',        // fun < 35
            'sick',         // health < 25
            'amused',       // fun > 70
            'full',         // hunger > 85
            'rested',       // sleep > 70
            'healthy',      // health > 70
            'dirty',        // cleanliness < 30
            'uncomfortable' // bladder < 30
        ];

        for (const m of checkList) {
            if (pet.hasMoodlet(m)) {
                moodlets.push(m);
            }
        }
        return moodlets;
    }

    // Obter want atual
    function getWant() {
        const want = globalThis.App?.pet?.stats?.current_want;
        if (!want?.type) return null;

        return {
            type: want.type,
            item: want.item,
        };
    }

    // NEW: Inventory summary for the agent
    function getInventorySummary() {
        const App = globalThis.App;
        const inventory = App?.pet?.inventory || {};
        const definitions = App?.definitions?.food || {};

        // Contar comidas por tipo
        let foodCount = 0, treatCount = 0, medCount = 0;
        const foodItems = [];

        for (const [name, qty] of Object.entries(inventory.food || {})) {
            if (qty <= 0) continue;
            const def = definitions[name];
            if (!def) continue;

            // NOTE: Regular foods DON'T have 'type' field! Only treats and medicine have it.
            if (!def.type || def.type === 'food') {
                foodCount += qty;
                foodItems.push(name);
            } else if (def.type === 'treat') {
                treatCount += qty;
            } else if (def.type === 'med') {
                medCount += qty;
            }
        }

        return {
            food: foodCount,       // Total de comidas
            treats: treatCount,    // Total de petiscos
            medicine: medCount,    // Total medicine
            items: Object.keys(inventory.item || {}).length,  // Total de brinquedos
            foodNames: foodItems.slice(0, 3),  // Primeiros 3 nomes de comida
        };
    }

    // NOVO: Label do life stage
    function getLifeStageLabel(stage) {
        if (stage === 0) return 'baby';
        if (stage === 0.5) return 'child';
        if (stage === 1) return 'teen';
        if (stage === 2) return 'adult';
        if (stage >= 3) return 'elder';
        return 'unknown';
    }


    // Execute action received from agent
    function executeAction(action) {
        log('Executing action:', action);

        try {
            const Activities = globalThis.Activities;
            const App = globalThis.App;

            // Helper: Close any open menus before direct actions
            const closeMenusFirst = () => {
                try {
                    App.closeAllDisplays?.();
                } catch (e) {
                    log('[closeMenusFirst] Error:', e.message);
                }
            };

            switch (action.name) {
                // === BASIC NEEDS ===
                case 'bathe': {
                    closeMenusFirst(); // Close menus first!
                    // Bathe requires shell button clicks - simulate them for agent
                    App.is_agent_action_in_progress = true;
                    Activities.bathe();

                    // Simulate shell button clicks after bathe starts
                    setTimeout(() => {
                        for (let i = 0; i < 10; i++) {
                            setTimeout(() => {
                                App.gameplayControlsOverwrite?.();
                            }, i * 300);
                        }
                        // Clear flag when done
                        setTimeout(() => {
                            App.is_agent_action_in_progress = false;
                        }, 3500);
                    }, 500);

                    return { success: true, action: 'bathe' };
                }

                case 'poop':
                    closeMenusFirst(); // Close menus first!
                    Activities.poop();
                    return { success: true, action: 'poop' };

                case 'sleep':
                    closeMenusFirst(); // Close menus first!
                    App.handlers.sleep();
                    return { success: true, action: 'sleep' };

                case 'clean':
                    closeMenusFirst(); // Close menus first!
                    App.handlers.clean();
                    return { success: true, action: 'clean' };

                case 'pet': {
                    closeMenusFirst(); // Close menus first!
                    // Pet needs clicks for hearts - simulate them
                    App.is_agent_action_in_progress = true;
                    Activities.pet();

                    // Simulate clicks for heart animations
                    setTimeout(() => {
                        for (let i = 0; i < 8; i++) {
                            setTimeout(() => {
                                App.gameplayControlsOverwrite?.();
                            }, i * 400);
                        }
                        setTimeout(() => {
                            App.is_agent_action_in_progress = false;
                        }, 4000);
                    }, 500);

                    return { success: true, action: 'pet' };
                }

                // === DISCIPLINA ===
                case 'praise':
                    App.pet.praise();
                    return { success: true, action: 'praise' };

                case 'scold':
                    App.pet.scold();
                    return { success: true, action: 'scold' };

                // === COMIDA ===
                case 'feed': {
                    closeMenusFirst(); // Close menus first!
                    // Give food from inventory WITH VISUAL ANIMATION
                    const foodType = action.parameters?.foodType || 'food';
                    const feedResult = feedPetVisual(foodType);
                    if (feedResult.success) {
                        return { success: true, action: 'feed', foodType, foodName: feedResult.foodName };
                    } else {
                        return { success: false, action: 'feed', error: feedResult.error };
                    }
                }

                case 'give_medicine': {
                    closeMenusFirst(); // Close menus first!
                    const medResult = feedPet('med');
                    if (medResult.success) {
                        return { success: true, action: 'give_medicine', medicne: medResult.foodName };
                    } else {
                        return { success: false, action: 'give_medicine', error: medResult.error };
                    }
                }

                // === USAR ITEM (BRINQUEDO) PARA AUMENTAR FUN ===
                case 'use_item': {
                    closeMenusFirst(); // Close menus first!
                    // Use item from inventory to increase fun
                    const itemInventory = App.pet?.inventory?.item || {};
                    const itemDefs = App.definitions?.items || App.definitions?.item || {};
                    const currentLifeStage = App.petDefinition?.lifeStage;

                    // Filtrar itens que o pet tem E pode usar (idade)
                    const usableItems = Object.keys(itemInventory)
                        .filter(name => itemInventory[name] > 0)
                        .filter(name => {
                            const def = itemDefs[name];
                            if (!def) return false;
                            // If no age restriction, can use
                            if (!def.age) return true;
                            // If has restriction, check if current age is in the list
                            return def.age.includes(currentLifeStage);
                        });

                    if (usableItems.length === 0) {
                        return { success: false, action: 'use_item', error: 'No usable items for this age' };
                    }

                    // Pegar o item com maior fun_replenish
                    let bestItem = null;
                    let bestFun = 0;

                    for (const name of usableItems) {
                        const def = itemDefs[name];
                        if (def && (def.fun_replenish || 0) > bestFun) {
                            bestFun = def.fun_replenish || 0;
                            bestItem = { name, ...def };
                        }
                    }

                    if (!bestItem) {
                        // Get any usable item
                        const name = usableItems[0];
                        bestItem = { name, ...itemDefs[name] };
                    }

                    log('Using item:', bestItem.name, 'Fun gain:', bestItem.fun_replenish || 0);

                    // Use item via Activities.useItem (with visual animation!)
                    if (Activities?.useItem) {
                        App.is_agent_action_in_progress = true;
                        Activities.useItem(bestItem);

                        // Auto-release after interaction time
                        const interactionTime = bestItem.interaction_time || 10000;
                        setTimeout(() => {
                            App.is_agent_action_in_progress = false;
                        }, interactionTime + 2000);

                        return { success: true, action: 'use_item', item: bestItem.name, fun_gain: bestItem.fun_replenish || 0, visual: true };
                    }

                    // Fallback (shouldn't happen anymore): apply stats directly
                    log('WARNING: Activities.useItem not found, using fallback');
                    App.pet.stats.current_fun += (bestItem.fun_replenish || 15);
                    App.pet.stats.current_expression += (bestItem.expression_increase || 0);
                    App.pet.stats.current_logic += (bestItem.logic_increase || 0);
                    App.pet.stats.current_endurance += (bestItem.endurance_increase || 0);

                    return { success: true, action: 'use_item', item: bestItem.name, fun_gain: bestItem.fun_replenish || 15, fallback: true };
                }

                // === TRABALHO ===
                case 'work_stand': {
                    // Work with auto-stop after 180s and auto click simulation
                    App.is_agent_action_in_progress = true;
                    Activities.standWork();

                    // Auto-stop work after 180s (3 min)
                    setTimeout(() => {
                        App.gameplayControlsOverwrite?.();
                        App.is_agent_action_in_progress = false;
                    }, 180000);

                    return { success: true, action: 'work_stand' };
                }

                case 'work_office': {
                    App.is_agent_action_in_progress = true;
                    Activities.officeWork();

                    // Auto-stop work after 180s
                    setTimeout(() => {
                        App.gameplayControlsOverwrite?.();
                        App.is_agent_action_in_progress = false;
                    }, 180000);

                    return { success: true, action: 'work_office' };
                }

                // === ESCOLA ===
                case 'school_expression': {
                    // School with auto-win - shows scene, auto-completes
                    App.is_agent_action_in_progress = true;
                    App.setScene(App.scene.music_classroom);
                    App.toggleGameplayControls(false);
                    App.pet.stopMove();
                    App.pet.x = '50%';
                    App.pet.triggerScriptedState('idle', 8000, 0, true, () => {
                        App.pet.stats.current_expression += 2;
                        App.pet.stats.schoolClassesToday++;
                        App.displayPopup('+2 Expression!');
                        App.pet.playCheeringAnimation(() => {
                            App.setScene(App.scene.home);
                            App.toggleGameplayControls(true);
                            App.is_agent_action_in_progress = false;
                        });
                    });
                    return { success: true, action: 'school_expression' };
                }

                case 'school_logic': {
                    App.is_agent_action_in_progress = true;
                    App.setScene(App.scene.classroom);
                    App.toggleGameplayControls(false);
                    App.pet.stopMove();
                    App.pet.x = '50%';
                    App.pet.triggerScriptedState('idle', 8000, 0, true, () => {
                        App.pet.stats.current_logic += 2;
                        App.pet.stats.schoolClassesToday++;
                        App.displayPopup('+2 Logic!');
                        App.pet.playCheeringAnimation(() => {
                            App.setScene(App.scene.home);
                            App.toggleGameplayControls(true);
                            App.is_agent_action_in_progress = false;
                        });
                    });
                    return { success: true, action: 'school_logic' };
                }

                case 'school_endurance': {
                    App.is_agent_action_in_progress = true;
                    App.setScene(App.scene.classroom);
                    App.toggleGameplayControls(false);
                    App.pet.stopMove();
                    App.pet.x = '50%';
                    App.pet.triggerScriptedState('idle', 8000, 0, true, () => {
                        App.pet.stats.current_endurance += 2;
                        App.pet.stats.schoolClassesToday++;
                        App.displayPopup('+2 Endurance!');
                        App.pet.playCheeringAnimation(() => {
                            App.setScene(App.scene.home);
                            App.toggleGameplayControls(true);
                            App.is_agent_action_in_progress = false;
                        });
                    });
                    return { success: true, action: 'school_endurance' };
                }

                // === LOCAIS ===
                case 'go_park':
                    closeMenusFirst(); // Close menus first!
                    Activities.goToPark();
                    return { success: true, action: 'go_park' };

                case 'go_clinic':
                    Activities.goToClinic();
                    return { success: true, action: 'go_clinic' };

                case 'go_arcade': {
                    // Opens arcade menu VISUALLY
                    App.is_agent_action_in_progress = true;
                    Activities.goToArcade();
                    // Games menu opens automatically via goToArcade
                    setTimeout(() => {
                        App.is_agent_action_in_progress = false;
                    }, 3000);
                    return { success: true, action: 'go_arcade', menu_opened: 'game_list' };
                }

                // === MINIGAMES ===
                case 'play_flags': {
                    // Minigame auto-win with animation
                    App.is_agent_action_in_progress = true;
                    App.setScene(App.scene.full_grass || App.scene.park);
                    App.toggleGameplayControls(false);
                    App.pet.stopMove();
                    App.pet.x = '50%';
                    App.pet.y = '70%';
                    App.pet.triggerScriptedState('cheering', 5000, 0, true, () => {
                        const winAmount = 40 + Math.floor(Math.random() * 20);
                        App.pet.stats.gold += winAmount;
                        App.pet.stats.current_fun += 15;
                        App.displayPopup(`Won $${winAmount}!`);
                        App.pet.playCheeringAnimation(() => {
                            App.setScene(App.scene.home);
                            App.toggleGameplayControls(true);
                            App.is_agent_action_in_progress = false;
                        });
                    });
                    return { success: true, action: 'play_flags' };
                }

                case 'play_mimic': {
                    App.is_agent_action_in_progress = true;
                    App.setScene(App.scene.arcade);
                    App.toggleGameplayControls(false);
                    App.pet.stopMove();
                    App.pet.x = '50%';
                    App.pet.triggerScriptedState('cheering', 5000, 0, true, () => {
                        const winAmount = 60 + Math.floor(Math.random() * 30);
                        App.pet.stats.gold += winAmount;
                        App.pet.stats.current_fun += 15;
                        App.displayPopup(`Won $${winAmount}!`);
                        App.pet.playCheeringAnimation(() => {
                            App.setScene(App.scene.home);
                            App.toggleGameplayControls(true);
                            App.is_agent_action_in_progress = false;
                        });
                    });
                    return { success: true, action: 'play_mimic' };
                }

                // === BUY FOOD (Automatic, no UI) - Emergency only ===
                case 'buy_food': {
                    closeMenusFirst(); // Close menus first!
                    // Automatic purchase WITHOUT menu (use only in emergency)
                    const buyResult = buyAndEatFood('food');
                    if (buyResult.success) {
                        return { success: true, action: 'buy_food', ...buyResult };
                    } else {
                        return { success: false, action: 'buy_food', error: buyResult.error };
                    }
                }

                case 'buy_medicine': {
                    // Automatic purchase WITHOUT menu (use only in emergency)
                    const buyMedResult = buyAndEatFood('med');
                    if (buyMedResult.success) {
                        return { success: true, action: 'buy_medicine', ...buyMedResult };
                    } else {
                        return { success: false, action: 'buy_medicine', error: buyMedResult.error };
                    }
                }

                // === VACATION ===
                case 'vacation':
                    if ((App.pet?.stats?.gold || 0) < 250) {
                        return { success: false, action: 'vacation', error: 'Need 250 gold for vacation' };
                    }
                    Activities.goToVacation?.(Activities.seaVacation);
                    return { success: true, action: 'vacation' };

                case 'stay_parents':
                    Activities.stayAtParents();
                    return { success: true, action: 'stay_parents' };

                case 'pickup_parents':
                    Activities.stayAtParents(true);
                    return { success: true, action: 'pickup_parents' };

                // === EVENTOS ESPECIAIS ===
                // wedding - REMOVED (not used by agent)
                // birthday - REMOVED (not used by agent)

                case 'get_dressed': {
                    // Opens accessories menu to change clothes VISUALLY
                    App.handlers.open_accessory_list();
                    return { success: true, action: 'get_dressed', menu_opened: 'accessory_list' };
                }

                case 'revive':
                    Activities.revive();
                    return { success: true, action: 'revive' };

                // === LOCAIS COM MENUS VISUAIS ===
                case 'go_restaurant': {
                    // Goes to restaurant and OPENS FOOD MENU
                    App.is_agent_action_in_progress = true;
                    Activities.goToRestaurant();
                    setTimeout(() => {
                        App.is_agent_action_in_progress = false;
                        log('Restaurant menu opened - agent can now select items');
                    }, 3500);
                    return { success: true, action: 'go_restaurant', menu_opened: 'restaurant_slider' };
                }

                case 'go_mall': {
                    // Goes to mall and OPENS MALL MENU
                    App.is_agent_action_in_progress = true;
                    Activities.goToWalkwayMall();
                    setTimeout(() => {
                        App.is_agent_action_in_progress = false;
                        log('Mall menu opened - agent can now select items');
                    }, 3500);
                    return { success: true, action: 'go_mall', menu_opened: 'mall_activity_list' };
                }

                case 'go_market': {
                    // Goes to market and OPENS MARKET MENU
                    App.is_agent_action_in_progress = true;
                    Activities.goToMarket();
                    setTimeout(() => {
                        App.is_agent_action_in_progress = false;
                        log('Market menu opened - agent can now select items');
                    }, 3500);
                    return { success: true, action: 'go_market', menu_opened: 'market_menu' };
                }

                // === ADDITIONAL MINIGAMES (Auto-win with animations) ===
                case 'play_dog_washing': {
                    App.is_agent_action_in_progress = true;
                    App.setScene(App.scene.animalBathroom || App.scene.bathroom);
                    App.toggleGameplayControls(false);
                    App.pet.stopMove();
                    App.pet.x = '35%';
                    App.pet.triggerScriptedState('cheering', 6000, 0, true, () => {
                        const winAmount = 30 + Math.floor(Math.random() * 20);
                        App.pet.stats.gold += winAmount;
                        App.pet.stats.current_fun += 15;
                        App.displayPopup(`Won $${winAmount}!`);
                        App.pet.playCheeringAnimation(() => {
                            App.setScene(App.scene.home);
                            App.toggleGameplayControls(true);
                            App.is_agent_action_in_progress = false;
                        });
                    });
                    return { success: true, action: 'play_dog_washing' };
                }

                case 'play_bar_timing': {
                    App.is_agent_action_in_progress = true;
                    App.setScene(App.scene.arcade);
                    App.toggleGameplayControls(false);
                    App.pet.stopMove();
                    App.pet.x = '50%';
                    App.pet.triggerScriptedState('cheering', 5000, 0, true, () => {
                        const winAmount = 40 + Math.floor(Math.random() * 20);
                        App.pet.stats.gold += winAmount;
                        App.pet.stats.current_fun += 15;
                        App.displayPopup(`Won $${winAmount}!`);
                        App.pet.playCheeringAnimation(() => {
                            App.setScene(App.scene.home);
                            App.toggleGameplayControls(true);
                            App.is_agent_action_in_progress = false;
                        });
                    });
                    return { success: true, action: 'play_bar_timing' };
                }

                case 'play_falling_stuff': {
                    App.is_agent_action_in_progress = true;
                    App.setScene(App.scene.park);
                    App.toggleGameplayControls(false);
                    App.pet.stopMove();
                    App.pet.x = '50%';
                    App.pet.triggerScriptedState('cheering', 6000, 0, true, () => {
                        const winAmount = 25 + Math.floor(Math.random() * 15);
                        App.pet.stats.gold += winAmount;
                        App.pet.stats.current_fun += 15;
                        App.displayPopup(`Won $${winAmount}!`);
                        App.pet.playCheeringAnimation(() => {
                            App.setScene(App.scene.home);
                            App.toggleGameplayControls(true);
                            App.is_agent_action_in_progress = false;
                        });
                    });
                    return { success: true, action: 'play_falling_stuff' };
                }

                case 'play_plant_matching': {
                    App.is_agent_action_in_progress = true;
                    App.setScene(App.scene.arcade);
                    App.toggleGameplayControls(false);
                    App.pet.stopMove();
                    App.pet.x = '50%';
                    App.pet.triggerScriptedState('idle', 7000, 0, true, () => {
                        const winAmount = 40 + Math.floor(Math.random() * 20);
                        App.pet.stats.gold += winAmount;
                        App.pet.stats.current_fun += 15;
                        App.displayPopup(`Won $${winAmount}!`);
                        App.pet.playCheeringAnimation(() => {
                            App.setScene(App.scene.home);
                            App.toggleGameplayControls(true);
                            App.is_agent_action_in_progress = false;
                        });
                    });
                    return { success: true, action: 'play_plant_matching' };
                }

                // === GHOST/ANGEL/DEMON ===
                case 'ghost_befriend':
                    Activities.ghost_befriendingGame();
                    return { success: true, action: 'ghost_befriend' };

                case 'angel_bless':
                    Activities.angel_bless();
                    return { success: true, action: 'angel_bless' };

                case 'demon_scare':
                    Activities.demon_scare();
                    return { success: true, action: 'demon_scare' };

                // === SAVE ===
                case 'save':
                    App.save();
                    return { success: true, action: 'save' };

                // === WAIT ===
                case 'wait':
                    return { success: true, action: 'wait' };

                // =====================================================
                // === MENUS VISUAIS (para livestream) ===
                // =====================================================

                case 'open_main_menu': {
                    App.handlers.open_main_menu();
                    return { success: true, action: 'open_main_menu', menu_opened: 'main_menu' };
                }

                case 'open_care_menu': {
                    App.handlers.open_care_menu();
                    return { success: true, action: 'open_care_menu', menu_opened: 'care_menu' };
                }

                case 'open_feeding_menu': {
                    App.handlers.open_feeding_menu();
                    return { success: true, action: 'open_feeding_menu', menu_opened: 'feeding_menu' };
                }

                case 'open_food_list': {
                    // Opens food list from inventory
                    const filterType = action.parameters?.filterType || 'food';
                    App.handlers.open_food_list({ filterType });
                    return { success: true, action: 'open_food_list', menu_opened: 'food_list', filterType };
                }

                case 'open_bathroom_menu': {
                    App.handlers.open_bathroom_menu();
                    return { success: true, action: 'open_bathroom_menu', menu_opened: 'bathroom_menu' };
                }

                case 'open_stuff_menu': {
                    App.handlers.open_stuff_menu();
                    return { success: true, action: 'open_stuff_menu', menu_opened: 'stuff_menu' };
                }

                case 'open_phone': {
                    App.handlers.open_phone();
                    return { success: true, action: 'open_phone', menu_opened: 'phone_menu' };
                }

                case 'open_activity_list': {
                    App.handlers.open_activity_list();
                    return { success: true, action: 'open_activity_list', menu_opened: 'activity_list' };
                }

                case 'open_school_menu': {
                    App.handlers.open_school_activity_list();
                    return { success: true, action: 'open_school_menu', menu_opened: 'school_activity_list' };
                }

                case 'open_arcade_menu': {
                    App.handlers.open_game_list();
                    return { success: true, action: 'open_arcade_menu', menu_opened: 'game_list' };
                }

                case 'open_work_menu': {
                    App.handlers.open_works_list();
                    return { success: true, action: 'open_work_menu', menu_opened: 'works_list' };
                }

                case 'open_market_menu': {
                    App.handlers.open_market_menu();
                    return { success: true, action: 'open_market_menu', menu_opened: 'market_menu' };
                }

                case 'open_mall_menu': {
                    App.handlers.open_mall_activity_list();
                    return { success: true, action: 'open_mall_menu', menu_opened: 'mall_activity_list' };
                }

                case 'open_friends_list': {
                    App.handlers.open_friends_list();
                    return { success: true, action: 'open_friends_list', menu_opened: 'friends_list' };
                }

                case 'open_stats_menu': {
                    App.handlers.open_stats_menu();
                    return { success: true, action: 'open_stats_menu', menu_opened: 'stats_menu' };
                }

                case 'open_settings': {
                    App.handlers.open_settings();
                    return { success: true, action: 'open_settings', menu_opened: 'settings' };
                }

                case 'close_menus': {
                    App.closeAllDisplays();
                    return { success: true, action: 'close_menus' };
                }

                // =====================================================
                // === MENU INTERACTION (selecting items) ===
                // =====================================================

                case 'select_list_item': {
                    // Selects item in LIST type menu by index
                    const index = action.parameters?.index ?? 0;
                    const result = clickListItem(index);
                    log('Select list item:', { index, result });
                    return result;
                }

                case 'select_slider_item': {
                    // Navigates to item in SLIDER by index and confirms
                    const index = action.parameters?.index ?? 0;
                    const confirm = action.parameters?.confirm ?? true;
                    const result = selectSliderItem(index, confirm);
                    log('Select slider item:', { index, confirm, result });
                    return result;
                }

                case 'slider_next': {
                    // Navigates to next item in slider
                    const result = navigateSlider('next');
                    return result;
                }

                case 'slider_prev': {
                    // Navega para item anterior no slider
                    const result = navigateSlider('prev');
                    return result;
                }

                case 'slider_confirm': {
                    // Confirms current slider selection
                    const result = confirmSliderSelection();
                    return result;
                }

                case 'click_confirm_button': {
                    // Clicks confirmation dialog button
                    const index = action.parameters?.index ?? 0;
                    const result = clickConfirmButton(index);
                    return result;
                }

                case 'go_back': {
                    // Clicks the back button of current menu
                    const result = clickBackButton();
                    return result;
                }

                // === COMPRAS VISUAIS (com menus) ===
                case 'open_buy_food_menu': {
                    const filterType = action.parameters?.filterType || 'food';
                    App.handlers.open_food_list({ buyMode: true, filterType });
                    return { success: true, action: 'open_buy_food_menu', menu_opened: 'buy_food', filterType };
                }

                case 'open_buy_medicine_menu': {
                    App.handlers.open_food_list({ buyMode: true, filterType: 'med' });
                    return { success: true, action: 'open_buy_medicine_menu', menu_opened: 'buy_medicine' };
                }

                case 'open_buy_items_menu': {
                    App.handlers.open_item_list(true); // buyMode = true
                    return { success: true, action: 'open_buy_items_menu', menu_opened: 'buy_items' };
                }

                case 'open_buy_accessories_menu': {
                    App.handlers.open_accessory_list({ buyMode: true });
                    return { success: true, action: 'open_buy_accessories_menu', menu_opened: 'buy_accessories' };
                }

                // =====================================================
                // === NOVOS MENUS - TIER 1 (Divertidos para Stream) ===
                // =====================================================

                case 'open_fortune_teller': {
                    // View possible future evolutions (costs $$$)
                    App.handlers.open_fortune_teller();
                    return { success: true, action: 'open_fortune_teller', menu_opened: 'fortune_teller' };
                }

                case 'open_social_media': {
                    // Ver posts de outros pets (rede social in-game)
                    App.handlers.open_social_media();
                    return { success: true, action: 'open_social_media', menu_opened: 'social_media' };
                }

                case 'open_devil_town': {
                    // Menu do Devil Town (Halloween/especial)
                    App.handlers.open_devil_town_activity_list();
                    return { success: true, action: 'open_devil_town', menu_opened: 'devil_town_activities' };
                }

                case 'open_underworld': {
                    // Comprar potions com candies, trick-or-treat
                    App.handlers.open_underworld_menu();
                    return { success: true, action: 'open_underworld', menu_opened: 'underworld_menu' };
                }

                case 'open_seed_list': {
                    // Lista de sementes para plantar no jardim
                    const buyMode = action.parameters?.buyMode ?? false;
                    App.handlers.open_seed_list(buyMode);
                    return { success: true, action: 'open_seed_list', menu_opened: 'seed_list', buyMode };
                }

                // =====================================================
                // === NOVOS MENUS - TIER 2 (Bom ter) ===
                // =====================================================

                case 'open_craftables': {
                    // Fazer crafting de rooms, furniture, accessories
                    App.handlers.open_craftables_list();
                    return { success: true, action: 'open_craftables', menu_opened: 'craftables_list' };
                }

                case 'open_profile': {
                    // Show pet info (traits, playtime, UID)
                    App.handlers.open_profile();
                    return { success: true, action: 'open_profile', menu_opened: 'profile' };
                }

                case 'open_sell_list': {
                    // Vender comida por $$$
                    App.handlers.open_sell_list();
                    return { success: true, action: 'open_sell_list', menu_opened: 'sell_list' };
                }

                case 'open_family_tree': {
                    // View pet family tree
                    App.handlers.open_family_tree();
                    return { success: true, action: 'open_family_tree', menu_opened: 'family_tree' };
                }

                // =====================================================
                // === NOVOS MENUS - TIER 3 (Nice to have) ===
                // =====================================================

                case 'open_furniture_list': {
                    // Buy furniture for the room
                    App.handlers.open_furniture_list();
                    return { success: true, action: 'open_furniture_list', menu_opened: 'furniture_list' };
                }

                case 'open_room_backgrounds': {
                    // Comprar/trocar fundo do quarto
                    App.handlers.open_room_background_list();
                    return { success: true, action: 'open_room_backgrounds', menu_opened: 'room_backgrounds' };
                }

                case 'open_item_list': {
                    // View/buy items from inventory
                    const buyMode = action.parameters?.buyMode ?? false;
                    App.handlers.open_item_list(buyMode);
                    return { success: true, action: 'open_item_list', menu_opened: 'item_list', buyMode };
                }

                case 'open_accessory_list': {
                    // View/buy accessories
                    const buyMode = action.parameters?.buyMode ?? false;
                    const accessShop = action.parameters?.accessShop ?? null;
                    App.handlers.open_accessory_list({ buyMode, accessShop });
                    return { success: true, action: 'open_accessory_list', menu_opened: 'accessory_list', buyMode };
                }

                case 'open_active_buffs': {
                    // View active pet buffs
                    App.handlers.open_active_buffs();
                    return { success: true, action: 'open_active_buffs', menu_opened: 'active_buffs' };
                }

                case 'open_rabbitholes': {
                    // Iniciar atividades longas (viagens)
                    App.handlers.open_rabbitholes_list();
                    return { success: true, action: 'open_rabbitholes', menu_opened: 'rabbitholes_list' };
                }

                default:
                    return { success: false, error: `Unknown action: ${action.name}` };
            }
        } catch (error) {
            log('Error executing action:', error);
            return { success: false, error: error.message };
        }
    }

    // Feed pet - RETURNS result
    function feedPet(filterType = 'food') {
        const App = globalThis.App;
        const inventory = App.pet?.inventory?.food || {};

        // Get first available food of requested type with quantity > 0
        // NOTE: Regular foods don't have 'type' field. Only treats (type:'treat') and medicine (type:'med') have it.
        const foodItems = Object.keys(inventory).filter(name => {
            if ((inventory[name] || 0) <= 0) return false;
            const def = App.definitions?.food?.[name];
            if (!def) return false;

            const itemType = def.type || 'food';  // Default to 'food' if no type

            if (filterType === 'food') return !def.type || itemType === 'food';  // Regular food has no type
            if (filterType === 'treat') return itemType === 'treat';
            if (filterType === 'med') return itemType === 'med';
            return true;
        });

        if (foodItems.length > 0) {
            const foodName = foodItems[0];
            const foodDef = App.definitions?.food?.[foodName];

            // Remove from inventory
            App.pet.inventory.food[foodName] -= 1;

            // Apply food effects directly to stats
            // NOTE: App.pet.eat() doesn't exist! Pet.feed() is for UI animations only.
            App.pet.stats.current_hunger += (foodDef.hunger_replenish || 0);
            App.pet.stats.current_fun += (foodDef.fun_replenish || 0);
            App.pet.stats.current_health += (foodDef.health_replenish || 0);
            if (foodDef.sleep_replenish) App.pet.stats.current_sleep += foodDef.sleep_replenish;

            // For medicine, apply special effects
            if (filterType === 'med') {
                if (foodDef.expression_increase) App.pet.stats.current_expression += foodDef.expression_increase;
                if (foodDef.logic_increase) App.pet.stats.current_logic += foodDef.logic_increase;
                if (foodDef.endurance_increase) App.pet.stats.current_endurance += foodDef.endurance_increase;
                if (foodDef.discipline_increase) App.pet.stats.current_discipline += foodDef.discipline_increase;
            }

            log('Fed pet with:', foodName, 'Effects:', {
                hunger: foodDef.hunger_replenish || 0,
                fun: foodDef.fun_replenish || 0,
                health: foodDef.health_replenish || 0
            });
            return { success: true, foodName };
        } else {
            log('No food available of type:', filterType);
            return { success: false, error: `No ${filterType} in inventory. Use buy_food or work_stand.` };
        }
    }

    // VISUAL Feed pet from inventory using Pet.feed() (shows eating animation in kitchen)
    function feedPetVisual(filterType = 'food') {
        const App = globalThis.App;
        const definitions = App?.definitions?.food || {};
        const inventory = App.pet?.inventory?.food || {};

        // Get first available food of requested type with quantity > 0
        const foodItems = Object.keys(inventory).filter(name => {
            if ((inventory[name] || 0) <= 0) return false;
            const def = definitions[name];
            if (!def) return false;

            const itemType = def.type || 'food';
            if (filterType === 'food') return !def.type || itemType === 'food';
            if (filterType === 'treat') return itemType === 'treat';
            if (filterType === 'med') return itemType === 'med';
            return true;
        });

        if (foodItems.length > 0) {
            const foodName = foodItems[0];
            const foodDef = definitions[foodName];

            // Remove from inventory
            App.pet.inventory.food[foodName] -= 1;

            // Set flag to block agent until animation completes
            App.is_agent_action_in_progress = true;

            // Use Pet.feed() for VISUAL eating animation
            // Params: sprite, hunger_value, type, forced, onEndFn
            App.pet.feed(
                foodDef.sprite,
                foodDef.hunger_replenish || 0,
                filterType,
                true,  // forced = skip refuse
                () => {
                    // Animation complete - unblock agent
                    App.is_agent_action_in_progress = false;
                    log('Visual feed complete:', foodName);
                }
            );

            log('Visual feeding pet with:', foodName);
            return { success: true, foodName };
        } else {
            log('No food available of type:', filterType);
            return { success: false, error: `No ${filterType} in inventory. Use buy_food or work_stand.` };
        }
    }

    // Buy and eat food automatically (no UI needed)
    function buyAndEatFood(filterType = 'food') {
        const App = globalThis.App;
        const gold = App?.pet?.stats?.gold || 0;
        const definitions = App?.definitions?.food || {};

        // Find cheapest food of requested type
        // NOTE: Most regular foods DON'T have a 'type' field! Only treats (type:'treat') and medicine (type:'med') have it.
        // Foods without 'type' are regular food.
        const petLifeStage = App?.petDefinition?.lifeStage ?? 0;

        const availableFoods = Object.entries(definitions)
            .filter(([name, def]) => {
                // Allow price = 0 (free items like milk for baby)
                if (def.price === undefined || def.price === null) return false;
                if (def.price < 0) return false;
                if (def.unbuyable || def.cookableOnly) return false;  // Skip unbuyable and cookable-only items

                // Check age restriction - baby can only eat milk!
                if (def.age && def.age.length > 0) {
                    // Convert lifeStage to LIFE_STAGE format: 0=baby, 0.5→1=child, 1→2=teen, 2→3=adult, 3+→4=elder
                    const ageIndex = petLifeStage <= 0 ? 0 : petLifeStage <= 0.5 ? 1 : petLifeStage <= 1 ? 2 : petLifeStage <= 2 ? 3 : 4;
                    if (!def.age.includes(ageIndex)) return false;  // Pet can't eat this food
                }

                const itemType = def.type || 'food';  // Default to 'food' if no type specified

                if (filterType === 'food') return itemType === 'food' || !def.type;  // Regular food
                if (filterType === 'med') return itemType === 'med';
                if (filterType === 'treat') return itemType === 'treat';
                return true;
            })
            .sort((a, b) => a[1].price - b[1].price);  // Sort by price ascending

        if (availableFoods.length === 0) {
            return { success: false, error: 'No food definitions available in game' };
        }

        const [cheapestName, cheapestDef] = availableFoods[0];
        const price = cheapestDef.price;

        if (gold < price) {
            return { success: false, error: `Not enough gold. Need ${price}, have ${gold}. Use work_stand first.` };
        }

        // Pay for food
        App.pet.stats.gold -= price;

        const foodDef = cheapestDef;

        log('Buying and feeding (with animation):', cheapestName, 'for', price, 'gold');

        // Block agent until animation completes
        App.is_agent_action_in_progress = true;

        // Use Pet.feed() for VISUAL eating animation (goes to kitchen, shows eating)
        // This is ALWAYS visible for livestream!
        App.pet.feed(
            foodDef.sprite,
            foodDef.hunger_replenish || 0,
            filterType,  // 'food', 'treat', or 'med'
            true,  // forced = true (don't check hunger level)
            () => {
                // Animation complete - apply any remaining effects
                App.pet.stats.current_fun += (foodDef.fun_replenish || 0);
                App.pet.stats.current_health += (foodDef.health_replenish || 0);
                if (foodDef.sleep_replenish) App.pet.stats.current_sleep += foodDef.sleep_replenish;

                // For medicine, apply special effects
                if (filterType === 'med') {
                    if (foodDef.expression_increase) App.pet.stats.current_expression += foodDef.expression_increase;
                    if (foodDef.logic_increase) App.pet.stats.current_logic += foodDef.logic_increase;
                    if (foodDef.endurance_increase) App.pet.stats.current_endurance += foodDef.endurance_increase;
                    if (foodDef.discipline_increase) App.pet.stats.current_discipline += foodDef.discipline_increase;
                }

                // Release agent after animation (5 seconds for eating animation)
                setTimeout(() => {
                    App.is_agent_action_in_progress = false;
                }, 1000);

                log('Fed pet with animation complete:', cheapestName);
            }
        );

        return { success: true, foodName: cheapestName, price, goldRemaining: App.pet.stats.gold, animated: true };
    }

    // =====================================================
    // MENU INTERACTION FUNCTIONS
    // =====================================================

    // Clicar em item de menu tipo LISTA
    function clickListItem(index) {
        try {
            // IMPORTANTE: Buscar APENAS em .screen-wrapper para excluir templates em .cloneables
            const listContainer = document.querySelector('.screen-wrapper .generic-list-container:not(.hidden):not(.popup):not(.confirm)');

            if (!listContainer) {
                log('[clickListItem] ERRO: Nenhum list menu aberto em .screen-wrapper');
                return { success: false, error: 'No list menu open' };
            }

            log('[clickListItem] Container encontrado:', listContainer.className);

            // List buttons are button.generic-btn.stylized
            const items = listContainer.querySelectorAll('button.generic-btn.stylized');
            log('[clickListItem] Botões encontrados:', items.length);

            // Listar todos os itens para debug
            items.forEach((btn, i) => {
                log(`[clickListItem] Item[${i}]: "${btn.textContent?.trim()?.substring(0, 30)}" disabled=${btn.disabled}`);
            });

            if (index < 0 || index >= items.length) {
                log('[clickListItem] ERROR: Invalid index', index, 'of', items.length);
                return { success: false, error: `Invalid index ${index}, menu has ${items.length} items` };
            }

            const item = items[index];
            const itemText = item.textContent?.trim()?.substring(0, 40);

            if (item.disabled || item.classList.contains('disabled')) {
                log('[clickListItem] ERROR: Item disabled:', itemText);
                return { success: false, error: `Item ${index} is disabled` };
            }

            log('[clickListItem] Clicando em:', itemText);

            // Simular clique visual
            item.classList.add('clicking');
            setTimeout(() => item.classList.remove('clicking'), 200);

            // METHOD 1: Call onclick directly if exists
            if (item.onclick) {
                log('[clickListItem] Executing onclick directly...');
                try {
                    item.onclick();
                } catch (e) {
                    log('[clickListItem] Erro no onclick:', e.message);
                }
            }

            // METHOD 2: Dispatch real click event
            const clickEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                view: window
            });
            item.dispatchEvent(clickEvent);

            log('[clickListItem] SUCESSO! Clicou em:', itemText);
            return { success: true, action: 'select_list_item', index, itemName: itemText };
        } catch (e) {
            log('[clickListItem] ERRO CATCH:', e.message);
            return { success: false, error: e.message };
        }
    }

    // Selecionar item no SLIDER
    function selectSliderItem(targetIndex, shouldConfirm = true) {
        try {
            const sliderContainer = document.querySelector('.screen-wrapper .generic-slider-container:not(.hidden)');
            if (!sliderContainer) {
                return { success: false, error: 'No slider menu open' };
            }

            const items = sliderContainer.querySelectorAll('.slider-item');
            if (targetIndex < 0 || targetIndex >= items.length) {
                return { success: false, error: `Invalid index ${targetIndex}, slider has ${items.length} items` };
            }

            // Find current index
            let currentIndex = Array.from(items).findIndex(item => item.classList.contains('active'));
            if (currentIndex === -1) currentIndex = 0;

            // Navigate to desired item (real buttons: .slide-left, .slide-right)
            const nextBtn = sliderContainer.querySelector('.slide-right');
            const prevBtn = sliderContainer.querySelector('.slide-left');

            const navigateToIndex = async () => {
                while (currentIndex !== targetIndex) {
                    if (currentIndex < targetIndex && nextBtn) {
                        nextBtn.click();
                        currentIndex++;
                    } else if (currentIndex > targetIndex && prevBtn) {
                        prevBtn.click();
                        currentIndex--;
                    } else {
                        break;
                    }
                    await new Promise(r => setTimeout(r, 200)); // Delay between navigations
                }
            };

            navigateToIndex().then(() => {
                if (shouldConfirm) {
                    setTimeout(() => {
                        // Accept button is #accept-btn
                        const acceptBtn = sliderContainer.querySelector('#accept-btn');
                        if (acceptBtn && !acceptBtn.disabled) {
                            acceptBtn.click();
                            log('Slider item confirmed:', targetIndex);
                        }
                    }, 400);
                }
            });

            return { success: true, action: 'select_slider_item', targetIndex, willConfirm: shouldConfirm };
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    // Navigate slider (next/previous)
    function navigateSlider(direction) {
        try {
            const sliderContainer = document.querySelector('.screen-wrapper .generic-slider-container:not(.hidden)');
            if (!sliderContainer) {
                return { success: false, error: 'No slider menu open' };
            }

            // Real buttons: .slide-left, .slide-right
            let btn;
            if (direction === 'next') {
                btn = sliderContainer.querySelector('.slide-right');
            } else {
                btn = sliderContainer.querySelector('.slide-left');
            }

            if (btn && !btn.classList.contains('disabled')) {
                btn.click();
                return { success: true, action: `slider_${direction}` };
            }

            return { success: false, error: `No ${direction} button found or disabled` };
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    // Confirm current slider selection
    function confirmSliderSelection() {
        try {
            const sliderContainer = document.querySelector('.screen-wrapper .generic-slider-container:not(.hidden)');
            if (!sliderContainer) {
                return { success: false, error: 'No slider menu open' };
            }

            // Accept button is #accept-btn
            const acceptBtn = sliderContainer.querySelector('#accept-btn');
            if (acceptBtn && !acceptBtn.disabled) {
                acceptBtn.click();
                return { success: true, action: 'slider_confirm' };
            }

            return { success: false, error: 'No accept button found or disabled' };
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    // Click confirmation dialog button
    function clickConfirmButton(index) {
        try {
            const confirmContainer = document.querySelector('.screen-wrapper .generic-list-container.confirm:not(.hidden)');
            if (!confirmContainer) {
                return { success: false, error: 'No confirm dialog open' };
            }

            // Buttons are inside .buttons-container
            const buttons = confirmContainer.querySelectorAll('.buttons-container button');
            if (index < 0 || index >= buttons.length) {
                return { success: false, error: `Invalid button index ${index}, has ${buttons.length} buttons` };
            }

            const btn = buttons[index];
            if (btn.disabled) {
                return { success: false, error: `Button ${index} is disabled` };
            }

            btn.click();
            return { success: true, action: 'click_confirm_button', index, buttonName: btn.textContent?.trim() };
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    // Click back button
    function clickBackButton() {
        try {
            // Try to find back button in different menu types
            const backBtn = document.querySelector('.back-btn:not(.hidden), .back-sound:not(.hidden), [class*="cancel"]:not(.hidden)');
            if (backBtn) {
                backBtn.click();
                return { success: true, action: 'go_back' };
            }

            // Tentar fechar display ativo
            const App = globalThis.App;
            if (App?.closeAllDisplays) {
                App.closeAllDisplays();
                return { success: true, action: 'go_back', method: 'closeAllDisplays' };
            }

            return { success: false, error: 'No back button found' };
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    function connect() {
        if (ws && ws.readyState === WebSocket.OPEN) {
            return;
        }

        log('Connecting to WebSocket...', CONFIG.WS_URL);

        try {
            ws = new WebSocket(CONFIG.WS_URL);

            ws.onopen = () => {
                log('Connected to agent server!');
                isConnected = true;
                startStateLoop();
            };

            ws.onmessage = (event) => {
                try {
                    const message = JSON.parse(event.data);
                    log('Received message:', message);

                    if (message.type === 'action') {
                        const result = executeAction(message.action);
                        ws.send(JSON.stringify({
                            type: 'action_result',
                            result,
                            timestamp: Date.now()
                        }));
                    }
                } catch (e) {
                    log('Error processing message:', e);
                }
            };

            ws.onclose = () => {
                log('Disconnected from agent server');
                isConnected = false;
                stopStateLoop();

                // Tentar reconectar
                setTimeout(connect, CONFIG.RECONNECT_DELAY);
            };

            ws.onerror = (error) => {
                log('WebSocket error:', error);
            };

        } catch (error) {
            log('Failed to connect:', error);
            setTimeout(connect, CONFIG.RECONNECT_DELAY);
        }
    }

    // Iniciar loop de envio de estado
    function startStateLoop() {
        if (stateInterval) return;

        stateInterval = setInterval(() => {
            if (!isConnected || !ws || ws.readyState !== WebSocket.OPEN) {
                return;
            }

            const state = getGameState();
            if (state) {
                ws.send(JSON.stringify({
                    type: 'state',
                    state
                }));
            }
        }, CONFIG.STATE_INTERVAL);

        log('State loop started');
    }

    // Parar loop de envio de estado
    function stopStateLoop() {
        if (stateInterval) {
            clearInterval(stateInterval);
            stateInterval = null;
            log('State loop stopped');
        }
    }

    // Expor API global para debug
    globalThis.AgentBridge = {
        connect,
        disconnect: () => {
            if (ws) ws.close();
        },
        getState: getGameState,
        executeAction,
        isConnected: () => isConnected,
    };

    // Start connection when game loads
    if (document.readyState === 'complete') {
        setTimeout(connect, 2000); // Wait for game to initialize
    } else {
        window.addEventListener('load', () => {
            setTimeout(connect, 2000);
        });
    }

    log('Agent Bridge loaded!');

})();
