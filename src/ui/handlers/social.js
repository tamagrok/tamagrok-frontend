/**
 * Social Handlers
 * 
 * Handlers for social features: phone, friends, social media, hubchi.
 * 
 * @module ui/handlers/social
 */

import { random } from '../../utils/random.js';
import { randomFromArray } from '../../utils/array.js';

/**
 * open_phone - Opens phone menu
 * Hubchi, SnapMeal, friends, birthday, social media, vacation
 */
export function open_phone() {
    const App = globalThis.App;
    const Activities = globalThis.Activities;
    const PetDefinition = globalThis.PetDefinition;
    const moment = globalThis.moment;

    App.displayList([
        {
            _disable: App.petDefinition.lifeStage <= PetDefinition.LIFE_STAGE.baby || !navigator?.onLine,
            name: `<span style="color: #ff00c6"><i class="icon fa-solid fa-globe"></i> hubchi</span> ${!navigator?.onLine ? App.getBadge('offline', 'gray') : ''}`,
            onclick: () => {
                if (App.petDefinition.lifeStage <= PetDefinition.LIFE_STAGE.baby) {
                    return App.displayPopup(`${App.petDefinition.name} is not old enough to go to hubchi!`);
                }

                if (!App.userName) {
                    App.handlers.show_set_username_dialog();
                    return true;
                }

                if (App.pet.stats.current_sleep < 10) {
                    return App.displayPopup(`${App.petDefinition.name} is too sleepy to go to HUBCHI!`);
                }

                return App.displayConfirm(`Enter Hubchi?`, [
                    {
                        name: 'yes',
                        onclick: async () => {
                            App.closeAllDisplays();
                            Activities.onlineHubTransition(async (fadeOverlay) => {
                                setTimeout(() => App.playSound('resources/sounds/task_complete.ogg', true));
                                const popup = App.displayPopup('Connecting...', App.INF);
                                App.temp.online = {};
                                App.temp.online.hasUploadedPetDef = await App.apiService.getPetDef();
                                App.temp.online.randomPetDefs = await App.apiService.getRandomPetDefs(7);
                                popup.close();
                                App.closeAllDisplays();
                                fadeOverlay.direction = false;

                                if (!App.temp.online?.randomPetDefs) {
                                    App.displayPopup('Error! Cannot connect.');
                                    App.setScene(App.scene.home);
                                    App.toggleGameplayControls(true);
                                    return false;
                                }

                                setTimeout(() => App.playSound('resources/sounds/task_complete_02.ogg', true));
                                Activities.goToOnlineHub();
                            });

                            App.sendAnalytics('go_to_online_hub');
                        }
                    },
                    {
                        name: 'no',
                        class: 'back-btn',
                        onclick: () => { }
                    },
                ]);
            }
        },
        {
            _disable: App.petDefinition.lifeStage <= PetDefinition.LIFE_STAGE.baby,
            name: `<span style="color: mediumvioletred"> <i class="fa-solid fa-burger icon"></i> SnapMeal </span>`,
            onclick: () => openSnapMealMenu()
        },
        {
            name: `friends`,
            onclick: () => {
                App.handlers.open_friends_list(null, null, [
                    {
                        name: `<i class="fa-solid fa-plus icon"></i> Add Friend`,
                        onclick: () => App.handlers.open_hubchi_search(),
                    }
                ]);
                return true;
            }
        },
        {
            _ignore: App.petDefinition.lifeStage >= PetDefinition.LIFE_STAGE.elder,
            name: 'have birthday',
            onclick: () => {
                let nextBirthday = App.petDefinition.getNextBirthdayDate();
                if (moment().isBefore(nextBirthday)) {
                    return App.displayPopup(`${App.petDefinition.name} hasn't grown enough to age up<br><br>come back <b>${(moment(nextBirthday).fromNow())}</b>`, 5000);
                }
                App.displayConfirm(`This will age up ${App.petDefinition.name}<br>Are you sure?`, [
                    {
                        name: 'yes',
                        onclick: () => {
                            Activities.birthday();
                        }
                    },
                    {
                        name: 'no',
                        class: 'back-btn',
                        onclick: () => { },
                    }
                ]);
            }
        },
        {
            _disable: App.petDefinition.lifeStage <= PetDefinition.LIFE_STAGE.child,
            name: `social media`,
            onclick: () => {
                App.handlers.open_social_media();
                return true;
            }
        },
        {
            _disable: App.petDefinition.lifeStage <= PetDefinition.LIFE_STAGE.baby,
            name: `go on vacation`,
            onclick: () => {
                const price = 250;
                const { goToVacation } = Activities;
                App.displayConfirm(`Are you sure you want to send ${App.petDefinition.name} on a vacation? <br> it will cost you $${price} and ${App.petDefinition.name} will stay there until you decide to end their vacation <hr> <b>while on vacation, ${App.petDefinition.name}'s needs will not drop</b>`, [
                    {
                        name: `yes ($${price})`,
                        onclick: () => {
                            const commitFn = () => {
                                goToVacation(Activities.seaVacation);
                                App.sendAnalytics('go_on_vacation');
                                // achievements disabled
                                App.save();
                            };

                            if (!App.pay(price)) return;
                            if (App.animals?.list?.length) {
                                App.displayPopup('Your animal(s) will be taken care of while you are away!', 5000, commitFn);
                            } else commitFn();
                        }
                    },
                    {
                        name: 'no',
                        class: 'primary solid',
                        onclick: () => { }
                    }
                ]);
                return true;
            }
        },
        {
            name: `friend codes`,
            onclick: () => openFriendCodesMenu()
        }
    ], null, 'Phone');
}

/**
 * openSnapMealMenu - Food delivery sub-menu
 */
function openSnapMealMenu() {
    const App = globalThis.App;
    const UI = globalThis.UI;
    const Activities = globalThis.Activities;
    const Missions = globalThis.Missions;
    const PetDefinition = globalThis.PetDefinition;

    let list = [
        ...App.handlers.open_food_list({ buyMode: true, getListOnly: true, filterType: 'food', age: PetDefinition.LIFE_STAGE.adult }),
        ...App.handlers.open_food_list({ buyMode: true, getListOnly: true, filterType: 'treat', age: PetDefinition.LIFE_STAGE.adult }),
        ...App.handlers.open_food_list({
            buyMode: true,
            getListOnly: true,
            filterType: 'food',
            allowCookableOnly: true,
            age: PetDefinition.LIFE_STAGE.adult
        }).filter(item => item.current.cookableOnly),
    ]
        .filter(item => item.disabled)
        .map((food) => ({
            current: {
                ...food.current,
                price: food.current.cookableOnly
                    ? Math.floor(food.current.price * 10)
                    : Math.floor(food.current.price * App.constants.ONLINE_FOOD_ORDER_MARKUP),
            },
            foodName: food.foodName
        }));

    // make list length odd
    if (list.length % 2 === 0) {
        list = list.slice(0, -1);
    }

    if (!list.length) {
        return App.displayPopup('Sorry but <b>Snapmeal</b> is out of operation today!<br> <small>Please comeback tomorrow!</small>', 5000);
    }

    const getOrders = () => list.filter(item => item.current.orderAmount > 0);
    const getTotalPrice = () => getOrders().reduce(
        (acc, { current }) => acc + (current.price * current.orderAmount),
        0
    );

    const parentContainer = UI.genericListContainer();
    const content = UI.create({
        className: 'flex-grid-2x',
        parent: parentContainer,
        children: [
            ...list.map(({ current, foodName }) =>
            ({
                _mount: (me) => {
                    me.innerHTML = `
                            <div class="pointer-events-none">
                                <div class="x2"> ${App.getFoodCSprite(current.sprite)} </div>
                                <div class="flex-grid-2x__content ${!current.orderAmount ? 'opacity-half' : ''}">
                                    <span>X</span>
                                    <span id="order-amount">${current.orderAmount || 0}</span>
                                </div>
                                <div class="flex-grid-2x__title">
                                    <small>
                                        <i>$${current.price}</i>
                                        ${current.cookableOnly ? '★' : ''}
                                    </small>
                                </div>
                            </div>
                        `;
                },
                componentType: 'button',
                className: 'generic-btn stylized',
                onClick: (me) => {
                    const newOrderAmount = ((current.orderAmount || 0) + 1) % 4;
                    current.orderAmount = newOrderAmount;
                    me._mount();
                    parentContainer.querySelector('#submit-order')._mount();
                }
            })
            ),
            {
                innerHTML: App.getIcon('spinner fa-spin-pulse', true),
                _mount: (me) => {
                    const totalPrice = getTotalPrice();
                    me.disabled = !totalPrice;
                    me.innerHTML = `
                        <div class="x2"> 
                            ${App.getIcon('basket-shopping', true)}
                        </div>
                        <div class="flex-grid-2x__content">
                            $${totalPrice}
                        </div>
                    `;
                    if (totalPrice) {
                        me.innerHTML += App.getBadge(`Order!`);
                    }
                },
                componentType: 'button',
                className: 'generic-btn stylized primary solid',
                id: 'submit-order',
                disabled: true,
                onClick: () => {
                    const totalPrice = getTotalPrice();
                    return App.displayConfirm(`Are you sure you want to place your order for <b>$${getTotalPrice()}</b>?`, [
                        {
                            name: 'Yes',
                            onclick: () => {
                                if (!App.pay(totalPrice)) return false;
                                App.sendAnalytics('online_food_order', totalPrice);
                                getOrders().forEach(order => {
                                    App.addNumToObject(App.pet.inventory.food, order.foodName, order.current.orderAmount);
                                    Missions.done(Missions.TYPES.order_food);
                                });
                                App.displayPopup(
                                    `${App.getIcon('check-circle', true)} <br> Thanks for ordering! <br> <small>Your order will arrive shortly!</small>`,
                                    2500,
                                    () => {
                                        App.closeAllDisplays();
                                        Activities.receiveOrderedFood();
                                    }
                                );
                            }
                        },
                        {
                            name: 'No',
                            class: 'back-btn',
                            onclick: () => { }
                        }
                    ]);
                }
            }
        ]
    });

    return true;
}

/**
 * openFriendCodesMenu - Friend codes sub-menu
 */
function openFriendCodesMenu() {
    const App = globalThis.App;
    const PetDefinition = globalThis.PetDefinition;

    App.displayList([
        {
            name: 'get code',
            onclick: async () => {
                const loading = App.displayPopup('Loading...', App.INF);
                const pet = await window.idbKeyval.get('pet');
                loading.close();
                let charCode = 'friend:' + btoa(encodeURIComponent(JSON.stringify({ user_id: App.userId, pet })));
                navigator.clipboard.writeText(charCode);
                App.displayConfirm(`Your friend code has been copied to the clipboard!`, [
                    {
                        name: 'next',
                        onclick: () => {
                            App.displayConfirm(`Send it to your friend and they'll be able to add ${App.petDefinition.name} as a friend using <b>Phone > Friend Codes > Input code</b>`, [
                                {
                                    name: 'ok',
                                    onclick: () => { }
                                },
                            ]);
                        }
                    },
                ]);
                return true;
            }
        },
        {
            name: 'input code',
            onclick: () => {
                App.displayPrompt(`enter your friend code:`, [
                    {
                        name: 'enter',
                        onclick: (rawCode) => {
                            if (rawCode.indexOf('friend:') == -1) return App.displayPopup(`Invalid friend code!`);

                            let b64 = rawCode.replace('friend:', '');
                            try {
                                b64 = decodeURIComponent(atob(b64));
                                let json = JSON.parse(b64);
                                if (!json.pet) {
                                    throw 'error';
                                }

                                if (json.user_id === App.userId) return App.displayPopup(`You can't add yourself as a friend!`);

                                let petDef = json.pet;
                                let def = new PetDefinition().loadStats(petDef);

                                App.displayConfirm(`Are you trying to add <div style="font-weight: bold">${def.getCSprite()} ${def.name}?</div> as a friend?`, [
                                    {
                                        name: 'yes',
                                        onclick: () => {
                                            App.petDefinition.addFriend(def);
                                            App.closeAllDisplays();
                                            return App.displayPopup(`${def.name} was added to the friends list!`, 3000);
                                        }
                                    },
                                    {
                                        name: 'no',
                                        class: 'back-btn',
                                        onclick: () => { }
                                    },
                                ]);
                            } catch (e) {
                                return App.displayPopup('Invalid friend code!');
                            }
                        }
                    },
                    {
                        name: 'cancel',
                        class: 'back-btn',
                        onclick: () => { }
                    },
                ]);
                return true;
            }
        },
    ]);
    return true;
}

/**
 * open_friends_list - Opens friends list with interactions
 * @param {Function} onClickOverride - Onclick override
 * @param {Function} customFilter - Custom filter
 * @param {Array} additionalButtons - Additional buttons
 */
export function open_friends_list(onClickOverride, customFilter, additionalButtons = []) {
    const App = globalThis.App;
    const Activities = globalThis.Activities;
    const PetDefinition = globalThis.PetDefinition;
    const UI = globalThis.UI;

    const friends = customFilter
        ? App.petDefinition.friends.filter(customFilter)
        : App.petDefinition.friends;

    if (!friends.length && !additionalButtons.length) {
        App.displayPopup(`${App.petDefinition.name} doesn't have any friends right now<br><br><small>Visit the park to find new friends<small>`, 4000);
        return;
    }

    const monsterIcon = `<img class="icon" src="resources/img/misc/devil_icon.png"></img>`;
    const angelIcon = `<img class="icon" src="resources/img/misc/angel_icon.png"></img>`;
    const monsterSpan = App.constants.SPANS.monster;
    const angelSpan = App.constants.SPANS.angel;

    let friendsList;
    const mappedFriendsList = friends.map((friendDef, index) => {
        const name = friendDef.name || 'Unknown';
        const icon = friendDef.getCSprite();

        return {
            name: icon + name,
            onclick: () => {
                const isMonsterGhost = friendDef.stats.is_ghost === PetDefinition.GHOST_TYPE.devil;
                const isAngelGhost = friendDef.stats.is_ghost === PetDefinition.GHOST_TYPE.angel;
                if (onClickOverride) return onClickOverride(friendDef);

                const friendActivitiesList = App.displayList([
                    {
                        name: 'info',
                        onclick: () => {
                            const list = UI.genericListContainer();
                            UI.genericListContainerContent(`
                                <div class="inner-padding uppercase surface-stylized b-radius-10 flex flex-dir-col flex-gap-2">
                                    <div class="flex flex-dir-col flex-gap-05">
                                        <div>${icon} ${friendDef.name}</div>
                                        <small>(${friendDef.getLifeStageLabel()})</small>
                                        <small>
                                            ${isMonsterGhost ? monsterSpan : ''}
                                            ${isAngelGhost ? angelSpan : ''}
                                        </small>
                                    </div>
                                    <div></div>
                                    <div class="relative flex flex-dir-row align-center flex-gap-1">
                                        <div class="stats-label">Friendship</div>
                                        <b class="outlined-icon flex flex-center" style="width: 18px;">${App.getIcon('smile', true)}</b> 
                                        ${App.createProgressbar(friendDef.getFriendship() / 100 * 100).node.outerHTML}
                                    </div>
                                </div>
                            `, list);
                            return true;
                        }
                    },
                    {
                        _ignore: App.petDefinition.lifeStage < PetDefinition.LIFE_STAGE.adult || friendDef.lifeStage < PetDefinition.LIFE_STAGE.adult || friendDef.stats.is_player_family,
                        name: `go on date`,
                        onclick: () => {
                            if (friendDef.getFriendship() < 60) {
                                return App.displayPopup(`${App.petDefinition.name}'s friendship with ${friendDef.name} is too low <br><br> they don't want to go on a date.`, 5000);
                            }

                            App.displayConfirm(`Do you want to go on a date with <div>${icon} ${friendDef.name}</div>?`, [
                                {
                                    name: 'yes',
                                    onclick: () => {
                                        Activities.goOnDate(friendDef);
                                    }
                                },
                                {
                                    name: 'cancel',
                                    class: 'back-btn',
                                    onclick: () => { }
                                }
                            ]);

                            return true;
                        }
                    },
                    {
                        name: 'invite',
                        onclick: () => {
                            App.closeAllDisplays();
                            Activities.invitePlaydate(friendDef);
                        }
                    },
                    {
                        _disable: App.petDefinition.lifeStage <= PetDefinition.LIFE_STAGE.baby,
                        name: 'park',
                        onclick: () => {
                            App.closeAllDisplays();
                            Activities.goToPark(friendDef);
                        }
                    },
                    {
                        _disable: App.petDefinition.lifeStage <= PetDefinition.LIFE_STAGE.child,
                        name: 'gift',
                        onclick: () => {
                            App.displayConfirm(`Are you sure you want to give gift to ${icon} ${name}?`, [
                                {
                                    name: 'yes',
                                    onclick: () => {
                                        App.closeAllDisplays();
                                        App.handlers.open_item_list(null, null, (item) => {
                                            App.pet.inventory.item[item.name] -= 1;
                                            friendDef.increaseFriendship(Math.floor(item.price / 2.7));
                                            Activities.inviteGiveGift(friendDef);
                                        });
                                        return true;
                                    }
                                },
                                {
                                    name: 'no',
                                    class: 'back-btn',
                                    onclick: () => { }
                                }
                            ]);
                            return true;
                        }
                    },
                    {
                        name: 'unfriend',
                        onclick: () => {
                            App.displayConfirm(`Are you sure you want to unfriend ${icon} ${name}?`, [
                                {
                                    name: 'yes',
                                    onclick: () => {
                                        friendsList.close();
                                        friendActivitiesList.close();
                                        App.petDefinition.friends.splice(index, 1);
                                        App.handlers.open_friends_list();
                                    }
                                },
                                {
                                    name: 'no',
                                    class: 'back-btn',
                                    onclick: () => { }
                                }
                            ]);
                            return true;
                        }
                    }
                ]);
                return true;
            }
        };
    });

    friendsList = App.displayList([
        ...mappedFriendsList,
        ...additionalButtons,
    ]);
}

/**
 * open_social_media - Opens game social network
 * Posts, friends, messages
 */
export function open_social_media() {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;
    const Drawer = globalThis.Drawer;
    const Missions = globalThis.Missions;

    if (!App.temp.seenSocialMediaPosts) {
        App.temp.seenSocialMediaPosts = 0;
    }

    function showPost(petDefinition, noMood, noNextBtn) {
        if (++App.temp.seenSocialMediaPosts >= 12 && !noNextBtn) {
            return App.displayPopup('There are no more social media posts, comeback later!');
        }

        Missions.done(Missions.TYPES.check_social_post);

        let post = document.querySelector('.cloneables .post-container').cloneNode(true);
        document.querySelector('.screen-wrapper').appendChild(post);
        post.style.display = '';

        document.querySelector('.post-profile-icon').innerHTML = `${petDefinition.getCSprite()}`;

        let postDrawer = new Drawer(post.querySelector('.post-canvas'), 96, 96);
        let postText = post.querySelector('.post-text');

        let drawer = setInterval(() => {
            postDrawer.draw();
        }, 32);
        let close = () => {
            clearInterval(drawer);
            App.toggleGameplayControls(true);
            post.remove();
        };
        App.toggleGameplayControls(false, close);
        post.querySelector('.post-close').onclick = close;
        post.querySelector('.post-next').onclick = () => {
            close();
            showRandomPost();
        };
        if (noNextBtn) {
            post.querySelector('.post-next').remove();
        }

        let homeBackground = App.scene.home.image;
        if (petDefinition !== App.petDefinition)
            homeBackground = randomFromArray(
                Object.keys(App.definitions.room_background)
                    .map(roomName =>
                        App.definitions.room_background[roomName].image
                    )
            );

        const background = new Object2d({
            drawer: postDrawer,
            img: homeBackground,
            x: 0, y: 0, width: 96, height: 96,
        });

        const characterPositions = ['50%', '20%', '80%'],
            characterSpritePoses = [1, 11, 14, 8, 2, 12];

        const character = new Object2d({
            drawer: postDrawer,
            spritesheet: { ...petDefinition.spritesheet, cellNumber: randomFromArray(characterSpritePoses) },
            image: App.preloadedResources[petDefinition.sprite],
            x: randomFromArray(characterPositions), y: 55 + (petDefinition.spritesheet.offsetY * 2 || 0),
        });

        post.querySelector('.post-header').innerHTML = petDefinition.name;

        switch (App.pet.state) {
            default:
                const [text, pose, backgroundImg, backgroundSpritesheetDef] = randomFromArray(App.definitions.tweets.generic);
                postText.innerHTML = text;
                if (pose) character.spritesheet.cellNumber = pose;
                if (backgroundImg) background.setImg(backgroundImg);
                if (backgroundSpritesheetDef) background.spritesheet = backgroundSpritesheetDef;
        }

        if (!noMood) {
            if (App.pet.hasMoodlet('hungry')) {
                postText.innerHTML = 'Can go for a bite #hungy';
                character.spritesheet.cellNumber = 4;
                background.setImg(homeBackground);
            }
            if (App.pet.hasMoodlet('sleepy')) {
                postText.innerHTML = 'battery low, need a nap!';
                character.spritesheet.cellNumber = 4;
                background.setImg(homeBackground);
            }
            if (App.pet.hasMoodlet('bored')) {
                postText.innerHTML = 'Anyone wanna talk? #bored';
                character.spritesheet.cellNumber = 4;
                background.setImg(homeBackground);
            }
            if (App.pet.hasMoodlet('sick')) {
                postText.innerHTML = 'Not feeling too good... #tummyache';
                character.spritesheet.cellNumber = 4;
                background.setImg(homeBackground);
            }
        }
    }

    const showRandomPost = () => {
        App.petDefinition.stats.current_fun += random(0, 5);
        switch (random(0, 2, 3)) {
            case 0: App.pet.stats.current_expression += 0.5; break;
            case 1: App.pet.stats.current_endurance += 0.5; break;
            case 2: App.pet.stats.current_logic += 0.5; break;
        }
        let otherPetDef;
        if (App.petDefinition.friends && App.petDefinition.friends.length) {
            otherPetDef = randomFromArray(App.petDefinition.friends);
        } else {
            otherPetDef = App.getRandomPetDef();
        }
        showPost(otherPetDef, true);
    };

    App.displayList([
        {
            name: 'make post',
            onclick: () => {
                App.petDefinition.stats.current_fun += random(1, 5);
                App.pet.stats.current_expression += 0.5;
                showPost(App.petDefinition, null, true);
                return true;
            }
        },
        {
            name: 'explore posts',
            onclick: () => {
                showRandomPost();
                return true;
            }
        },
        {
            name: 'find friends',
            onclick: () => {
                const seed = App.getDayId(true);
                let potentialFriends = new Array(8)
                    .fill(undefined)
                    .map((spot, i) => App.getRandomPetDef(App.petDefinition.lifeStage, seed + (i * 128)));
                App.displayGrid([...potentialFriends.map(otherPetDef => {
                    return {
                        name: `${otherPetDef.getFullCSprite()}`,
                        class: 'bg-bef-1',
                        onclick: () => {
                            App.displayConfirm(`Do you want to send friend request to<br><b>${otherPetDef.getCSprite()} ${otherPetDef.name}?</b>`, [
                                {
                                    name: 'yes',
                                    onclick: () => {
                                        let willAcceptFriendRequest = random(0, 1) == 1;
                                        if (!willAcceptFriendRequest) {
                                            App.displayPopup(`${otherPetDef.name} did <b style="color: #ff6e74">not accept</b> ${App.petDefinition.name}'s friend request`);
                                            return;
                                        }
                                        let state = App.petDefinition.addFriend(otherPetDef);
                                        if (state) {
                                            App.displayPopup(`${otherPetDef.name} <b style="color: #87cf00">accepted</b> ${App.petDefinition.name}'s friend request!`);
                                            App.pet.stats.current_expression += 2;
                                        } else App.displayPopup(`${App.petDefinition.name} is already friends with ${otherPetDef.name}!`);
                                    }
                                },
                                {
                                    name: 'no',
                                    class: 'back-btn',
                                    onclick: () => { }
                                }
                            ]);
                            return true;
                        }
                    };
                }), {
                    name: '<i class="fa-solid fa-arrow-left back-sound"></i>',
                    class: 'back-sound',
                    onclick: () => { }
                }]);
                return true;
            }
        },
        {
            name: `send message`,
            onclick: () => {
                App.handlers.open_friends_list((friendDef) => {
                    if (friendDef.sentMessage) {
                        App.displayPopup(`${App.petDefinition.name} shouldn't spam ${friendDef.name}'s inbox!`, 3000);
                        return;
                    }
                    App.displayPopup(`sent message to ${friendDef.name}!`, 3000);
                    friendDef.increaseFriendship(10);
                    friendDef.sentMessage = true;
                    App.pet.stats.current_expression += 0.5;
                });
                return true;
            }
        }
    ]);
}

/**
 * open_hubchi_search - Opens online pets search
 */
export function open_hubchi_search() {
    const App = globalThis.App;

    App.displayPrompt(`Search for online player by their username`, [
        {
            name: 'search',
            onclick: async (username) => {
                if (!username) return true;
                const popup = App.displayPopup(`Searching for ${username}...`, App.INF);
                const res = await App.apiService.searchByUsername(username);
                popup.close();
                if (!res) return App.displayPopup(`Could not find user "${username}"`);
                const petDef = App.apiService.toLocalPetDef(res);
                App.displayConfirm(`
                    <b>Found:</b>
                    <div>${petDef.getCSprite()} ${petDef.name}</div>
                    <hr>
                    <small>Want to add as a friend?</small>
                `, [
                    {
                        name: 'yes',
                        onclick: () => {
                            App.petDefinition.addFriend(petDef);
                            App.displayPopup(`${petDef.name} added to friends list!`);
                        }
                    },
                    {
                        name: 'no',
                        class: 'back-btn',
                        onclick: () => { }
                    }
                ]);
            }
        },
        {
            name: 'cancel',
            class: 'back-btn',
            onclick: () => { }
        }
    ]);
    return true;
}

/**
 * open_fortune_teller - Opens the fortune teller NPC
 * Evolution predictions
 */
export function open_fortune_teller() {
    const App = globalThis.App;
    const PetDefinition = globalThis.PetDefinition;

    const price = App.constants.FORTUNE_TELLER_PRICE;

    if (App.petDefinition.lifeStage > PetDefinition.LIFE_STAGE.teen) {
        return App.displayPopup(`<b>${App.petDefinition.name}</b> is already fully evolved!`);
    }

    App.displayConfirm(`A glimpse into the future will cost you <b>$${price}</b>`, [
        {
            name: `pay ($${price})`,
            onclick: () => {
                if (!App.pay(price)) return;

                const evolutions = App.petDefinition.getAllPossibleEvolutions();
                const evolutionSprites = evolutions.map(e => PetDefinition.generateFullCSprite(e)).join('');

                App.displayConfirm(`
                    <small>The spirits whisper of possible futures...</small>
                    <hr>
                    <div class="flex flex-wrap justify-center">
                        ${evolutionSprites}
                    </div>
                    <hr>
                    <small>Care rating and skills may influence the outcome</small>
                `, [{
                    name: 'ok',
                    onclick: () => { }
                }]);
            }
        },
        {
            name: 'no',
            class: 'back-btn',
            onclick: () => { }
        }
    ]);
}

// Default export
export default {
    open_phone,
    open_friends_list,
    open_social_media,
    open_hubchi_search,
    open_fortune_teller,
};
