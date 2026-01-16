/**
 * Furniture System Module
 * Manages spawn and editing of furniture in scenes
 * Extracted from App.js lines 1457-1602
 */

/**
 * handleFurnitureSpawn - Manages spawn of active furniture in the scene
 * @param {Array} furnitureData - Furniture data to spawn
 * @param {boolean} removeOnly - If true, only removes existing furniture
 * @returns {Array} Array of active furniture objects
 */
export function handleFurnitureSpawn(furnitureData, removeOnly) {
    const App = globalThis.App;
    const Object2d = globalThis.Object2d;

    if (!furnitureData) furnitureData = App.ownedFurniture;

    if (App.activeFurnitureObjects?.length) {
        App.activeFurnitureObjects.forEach(o => o.removeObject());
    }

    App.activeFurnitureObjects = [];

    if (removeOnly || !App.isRoomFurnishable()) return;

    furnitureData.forEach?.(furniture => {
        if (!furniture.isActive) return;
        const furnitureDef = App.getFurnitureDefFromId(furniture.id);
        if (!furnitureDef)
            return console.log('furniture was not found', furniture);

        let lastY = 0;
        const furnitureObject = new Object2d({
            img: furnitureDef.image,
            x: furniture.x || 0,
            y: furniture.y || 0,
            z: furniture.z || App.constants.BACKGROUND_Z + 0.1,
            def: furniture,
            onDraw: (me) => {
                furnitureDef.onDraw?.(me);

                if (lastY === me.y) return;
                lastY = me.y;
                me.z = App.constants.BACKGROUND_Z +
                    0.3 +
                    ((me.y + (me.image.height)) * 0.01);
            }
        });
        App.activeFurnitureObjects.push(furnitureObject);
    });

    return App.activeFurnitureObjects;
}

/**
 * editFurniture - Interface for editing furniture position
 * @param {Object2d} gameObject - Furniture object to edit
 * @param {Function} callbackFn - Callback when editing is finished
 * @returns {boolean} true if editing started successfully
 */
export function editFurniture(gameObject, callbackFn) {
    const App = globalThis.App;

    if (!gameObject) return false;

    App.toggleGameplayControls(false);
    const editDisplay = document.createElement('div');
    editDisplay.className = 'absolute-fullscreen';
    document.querySelector('.screen-wrapper').appendChild(editDisplay);
    editDisplay.close = () => editDisplay.remove();
    editDisplay.innerHTML = `
        <div class="directional-control__container">
            <div class="controls-y">
                <div class="control" id="up"><i class="fa fa-angle-up"></i></div>
                <div class="controls-x">
                    <div class="control" id="left"><i class="fa fa-angle-left"></i></div>
                    <div class="control" id="right"><i class="fa fa-angle-right"></i></div>
                </div>
                <div class="bottom-container">
                    <div class="control" id="cancel"><i class="fa fa-times"></i></div>
                    <div class="control" id="down"><i class="fa fa-angle-down"></i></div>
                    <div class="control" id="apply"><i class="fa fa-check"></i></div>
                </div>
            </div>
        </div>
    `;

    let blinkerFloat = 0;
    const onEditDrawEvent = () => {
        blinkerFloat += 0.0085 * App.deltaTime;
        blinkerFloat = blinkerFloat % App.PI2;
        gameObject.opacity = Math.max(0.65, 0.65 + Math.sin(blinkerFloat) * 0.2);
    };
    App.registerOnDrawEvent(onEditDrawEvent);

    const objectInitialPosition = { x: gameObject.x, y: gameObject.y, z: gameObject.z };

    const leftButton = editDisplay.querySelector('.control#left');
    const rightButton = editDisplay.querySelector('.control#right');
    const upButton = editDisplay.querySelector('.control#up');
    const downButton = editDisplay.querySelector('.control#down');

    [leftButton, rightButton, upButton, downButton].forEach(button => {
        button.onclick = () => {
            moveObject(button);
        };
    });

    const moveObject = (button) => {
        const unit = 2.4;
        switch (button) {
            case leftButton: gameObject.x -= unit; break;
            case rightButton: gameObject.x += unit; break;
            case upButton: gameObject.y -= unit; break;
            case downButton: gameObject.y += unit; break;
        }
        App.playSound('resources/sounds/ui_click_04.ogg');
        App.vibrate();
    };

    const onEndFn = (state) => {
        App.toggleGameplayControls(true);
        editDisplay.close();
        App.unregisterOnDrawEvent(onEditDrawEvent);
        gameObject.opacity = 1;
        callbackFn?.(state);
    };

    editDisplay.querySelector('#apply').onclick = () => {
        App.playSound('resources/sounds/ui_click_03.ogg');
        App.vibrate();
        App.displayConfirm(`Do you want to save the current placement?`, [
            {
                name: 'yes',
                onclick: () => {
                    gameObject.def.x = gameObject.x;
                    gameObject.def.y = gameObject.y;
                    gameObject.def.z = gameObject.z;
                    onEndFn(true);
                }
            },
            {
                name: 'no',
                class: 'back-btn',
                onclick: () => { }
            }
        ]);
    };

    editDisplay.querySelector('#cancel').onclick = () => {
        App.playSound('resources/sounds/ui_click_02.ogg');
        App.vibrate();
        App.displayConfirm(`Are you sure you want to cancel the current placement?`, [
            {
                name: 'yes',
                onclick: () => {
                    gameObject.x = objectInitialPosition.x;
                    gameObject.y = objectInitialPosition.y;
                    gameObject.z = objectInitialPosition.z;
                    onEndFn(false);
                }
            },
            {
                name: 'no',
                class: 'back-btn',
                onclick: () => { }
            }
        ]);
    };

    App.sendAnalytics('edit_furniture');
    return true;
}

// Default export
export default {
    handleFurnitureSpawn,
    editFurniture,
};
