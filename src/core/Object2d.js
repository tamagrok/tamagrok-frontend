/**
 * TamaGROK - Object2d Class
 * Base class for all 2D objects in the game
 * 
 * Dependencies: App (global), lerp, recolorImage
 */

import { lerp } from '../utils/math.js';
import { recolorImage } from '../utils/image.js';

/**
 * 2D renderable object with sprite support, animations, and collision detection
 */
export class Object2d {
    static defaultDrawer = null;
    static colorOverrides = null;

    constructor(config) {
        // Safety check for removed parent
        if (config.parent?.isRemoved) {
            console.error('Cannot instantiate, parent is removed.', config);
            return false;
        }

        // Parent drawer - use default if not specified
        if (!config.drawer) {
            if (Object2d.defaultDrawer) {
                config.drawer = Object2d.defaultDrawer;
            } else {
                console.log('no default drawer');
                return false;
            }
        }

        // Default properties
        this.x = '50%';
        this.y = '50%';
        this.rotation = 0;
        this.imageSrc = '';

        // Assign all config properties
        for (let key of Object.keys(config)) {
            this[key] = config[key];
        }

        // Store original config
        this.config = config;

        // Initialize image
        if (!this.image) {
            this.image = new Image();
            this.setImg(config.img);
        } else {
            // DO NOT clone image - use directly to preserve naturalWidth
            // cloneNode(true) creates image with src but without loaded content
            this.imageSrc = this.image.src;
        }

        // Register with drawer
        this.id = this.drawer.addObject(this);
    }

    /**
     * Set image from URL path
     * @param {string} img - Image URL path
     */
    setImg(img) {
        if (!img) return;
        if (this.imageSrc === img) return;

        // Check for preloaded resource (App.preloadedResources injected at runtime)
        const preloaded = globalThis.App?.preloadedResources?.[img];

        if (preloaded && !this.noPreload) {
            return this.setImage(preloaded);
        }

        this.imageSrc = img;
        const overriddenSrc = globalThis.App?.checkResourceOverride?.(img) || img;
        this.image.src = overriddenSrc;
        this.image.onload = () => {
            this.image = this.applyColorOverrides(this.image);
        };
    }

    /**
     * Set image from preloaded Image object
     * @param {HTMLImageElement} image - Preloaded image
     */
    setImage(image) {
        if (!image) {
            console.warn('[Object2d] setImage chamado com image undefined');
            return;
        }
        this.imageSrc = image.src;
        this.image = image;
        const overriddenSrc = globalThis.App?.checkResourceOverride?.(this.image.src) || this.image.src;
        this.image.src = overriddenSrc;
        this.image.onload = () => {
            this.image = this.applyColorOverrides(this.image);
        };
    }

    /**
     * Apply color overrides/recoloring to image
     * @param {HTMLImageElement} image - Source image
     * @returns {HTMLImageElement} Recolored image or original
     */
    applyColorOverrides(image) {
        if (!Object2d.colorOverrides) return image;
        return recolorImage(image, Object2d.colorOverrides);
    }

    /**
     * Remove this object from the drawer
     */
    removeObject() {
        this.drawer?.removeObject?.(this);
    }

    /**
     * Copy properties from parent object
     * @param {string[]} ignoreList - Properties to not copy
     */
    mimicParent(ignoreList = []) {
        if (!this.parent) return;

        const should = (val) => !ignoreList.includes(val);

        if (should('x')) this.x = this.parent.x;
        if (should('y')) this.y = this.parent.y + this.parent.additionalY;
        if (should('inverted')) this.inverted = this.parent.inverted;
        if (should('upperHalfOffsetY')) this.upperHalfOffsetY = this.parent.upperHalfOffsetY;
        if (should('scale')) this.scale = this.parent.scale;
        if (should('opacity')) this.opacity = this.parent.opacity;

        if (should('spritesheet') && this.spritesheet) {
            this.spritesheet.cellNumber = this.parent.spritesheet.cellNumber;
        }
    }

    /**
     * Stop movement immediately
     */
    stopMove() {
        this.targetX = undefined;
        this.targetY = undefined;
    }

    /**
     * Move towards target position
     * @param {number} speed - Movement speed multiplier
     */
    moveToTarget(speed = 0.01) {
        const shouldMoveX = this.targetX !== undefined && this.targetX != this.x;
        const shouldMoveY = this.targetY !== undefined && this.targetY != this.y;
        let currentSpeed = shouldMoveX && shouldMoveY ? speed / 2 : speed;

        if (shouldMoveX) {
            this.isMoving = true;
            if (this.x > this.targetX)
                this.moveLeft(this.targetX, currentSpeed);
            else if (this.x < this.targetX)
                this.moveRight(this.targetX, currentSpeed);
        } else {
            this.isMoving = false;
        }

        if (shouldMoveY) {
            if (this.y > this.targetY)
                this.moveUp(this.targetY, currentSpeed);
            else if (this.y < this.targetY)
                this.moveDown(this.targetY, currentSpeed);
        }
    }

    moveRight(maxX, speed) {
        const deltaTime = globalThis.App?.deltaTime || 16;
        const velocity = this.x + speed * deltaTime;
        this.x = velocity > maxX ? maxX : velocity;
        this.inverted = true;
    }

    moveLeft(minX, speed) {
        const deltaTime = globalThis.App?.deltaTime || 16;
        const velocity = this.x - speed * deltaTime;
        this.x = velocity < minX ? minX : velocity;
        this.inverted = false;
    }

    moveUp(minY, speed) {
        const deltaTime = globalThis.App?.deltaTime || 16;
        const velocity = this.y - speed * 2 * deltaTime;
        this.y = velocity < minY ? minY : velocity;
    }

    moveDown(maxY, speed) {
        const deltaTime = globalThis.App?.deltaTime || 16;
        const velocity = this.y + speed * 2 * deltaTime;
        this.y = velocity > maxY ? maxY : velocity;
    }

    /**
     * Show debug bounding box
     */
    showBoundingBox(shrinkX, shrinkY) {
        const parent = this;
        if (!this.boundingBoxElement) {
            this.boundingBoxElement = new Object2d({
                parent,
                img: 'resources/img/misc/red_pixel.png',
                opacity: 0.25,
                onDraw: (me) => {
                    const bb = parent.getBoundingBox(shrinkX, shrinkY);
                    me.x = bb.x;
                    me.y = bb.y;
                    me.width = bb.width;
                    me.height = bb.height;
                }
            });
            new Object2d({
                img: 'resources/img/misc/red_pixel.png',
                x: 0, y: 0, z: 999,
                parent: this.boundingBoxElement,
                onDraw: (me) => {
                    me.x = me.parent.x;
                    me.y = me.parent.y + (me.parent.height);
                    me.width = me.parent.width;
                }
            });
        }
    }

    /**
     * Hide debug bounding box
     */
    hideBoundingBox() {
        this.boundingBoxElement?.removeObject?.();
        this.boundingBoxElement = null;
    }

    /**
     * Get bounding box for collision detection
     * @param {number} shrinkX - Shrink on X axis
     * @param {number} shrinkY - Shrink on Y axis
     * @returns {{x: number, y: number, width: number, height: number}}
     */
    getBoundingBox(shrinkX = 0, shrinkY = 0) {
        const scale = this.scale ?? 1;

        const baseWidth = this.spritesheet?.cellSize || this.width || this.image.width;
        const baseHeight = this.spritesheet?.cellSize || this.height || this.image.height;

        const width = (baseWidth - shrinkX * 2) * scale;
        const height = (baseHeight - shrinkY * 2) * scale;

        const x = (this.x + (this.additionalX || 0)) - (width - (baseWidth - shrinkX * 2)) / 2;
        const y = (this.y + (this.additionalY || 0)) - (height - (baseHeight - shrinkY * 2)) / 2;

        return { x, y, width, height };
    }

    /**
     * Check collision with another bounding box
     * @param {{x: number, y: number, width: number, height: number}} otherBoundingBox
     * @returns {boolean}
     */
    isColliding(otherBoundingBox) {
        const currentBoundingBox = this.getBoundingBox();
        return (
            currentBoundingBox.x < otherBoundingBox.x + otherBoundingBox.width &&
            currentBoundingBox.x + currentBoundingBox.width > otherBoundingBox.x &&
            currentBoundingBox.y < otherBoundingBox.y + otherBoundingBox.height &&
            currentBoundingBox.y + currentBoundingBox.height > otherBoundingBox.y
        );
    }

    /**
     * Show selection/highlight outline
     * @param {string} color - CSS color
     * @param {boolean} setAsInitial - Whether to set as initial filter
     */
    showOutline(color = '#7CE0E6', setAsInitial) {
        if (!setAsInitial) {
            if (this._initialFilter == null) this._initialFilter = this.filter || '';
        }
        const outlineFilter = [
            `drop-shadow(0px 1px 0px ${color})`,
            `drop-shadow(1px 0px 0px ${color})`,
            `drop-shadow(-1px 0px 0px ${color})`,
        ].join(' ');
        this.filter = `${this._initialFilter || ''} ${outlineFilter}`.trim();
    }

    /**
     * Hide selection outline
     */
    hideOutline() {
        this.filter = this._initialFilter != null ? this._initialFilter : this.filter;
        this._initialFilter = this.filter;
    }

    // === Static Methods ===

    static setColorOverrides(colors) {
        Object2d.colorOverrides = colors;
    }

    static setDrawer(drawer) {
        Object2d.defaultDrawer = drawer;
    }

    // === Built-in Animations ===

    static animations = {
        /**
         * Flip sprite horizontally at interval
         */
        flip: function (me, flipTime = 300) {
            const time = globalThis.App?.time || Date.now();
            if (!me.nextFlipMs || time > me.nextFlipMs) {
                me.inverted = !me.inverted;
                me.nextFlipMs = time + flipTime;
            }
        },

        /**
         * Bobbing/floating animation
         */
        bob: function (me, bobSpeed = 0.01, bobStrength = 0.4) {
            const deltaTime = globalThis.App?.deltaTime || 16;
            const PI2 = globalThis.App?.PI2 || Math.PI * 2;
            if (!me.bobFloat || me.bobFloat > PI2) me.bobFloat = 0;
            me.bobFloat += bobSpeed * deltaTime;
            const currentFloat = Math.sin(me.bobFloat) * bobStrength;
            me.y += currentFloat;
        },

        /**
         * Pixel breathing animation (upper half moves up/down)
         */
        pixelBreath: function (me, speed = 0.00145, diffPixels = 1) {
            const deltaTime = globalThis.App?.deltaTime || 16;
            if (me.currentOffset === undefined) me.currentOffset = 0;
            if (!me.breathFloat || me.breathFloat > 1) {
                me.breathFloat = 0;
                me.breathState = !me.breathState;
                me.currentOffset = me.breathState ? diffPixels : 0;
                me.upperHalfOffsetY = me.currentOffset;
            }
            me.breathFloat += speed * deltaTime;
        },

        /**
         * Circle around a point
         */
        circleAround: function (me, radius, deg, originX, originY) {
            let y = -Math.ceil(radius * Math.cos(deg));
            let x = Math.ceil(radius * Math.sin(deg));
            me.x = originX + x;
            me.y = originY + y;
        },

        /**
         * Pulsing scale animation
         */
        pulseScale: function (me, speed = 0.01, strength = 0.4) {
            const deltaTime = globalThis.App?.deltaTime || 16;
            const PI2 = globalThis.App?.PI2 || Math.PI * 2;
            if (!me.scale) me.scale = 1;
            if (!me.pulseScaleFloat || me.pulseScaleFloat >= PI2) me.pulseScaleFloat = 0;
            me.pulseScaleFloat += speed * deltaTime;
            let currentFloat = Math.sin(me.pulseScaleFloat) * strength;
            me.scale += currentFloat;
        },

        /**
         * Rotation animation
         */
        rotateAround: function (me, speed = 0.05) {
            const deltaTime = globalThis.App?.deltaTime || 16;
            if (!me.rotateAroundFloat) me.rotateAroundFloat = 0;
            me.rotation += speed * deltaTime;
        },

        /**
         * Cycle through spritesheet frames
         */
        cycleThroughFrames: function (me, delay = 250, alternateDirection) {
            if (!me.spritesheet) return;
            const maxCells = me.spritesheet.rows * me.spritesheet.columns;
            const time = globalThis.App?.time || Date.now();

            if (!me._cycleThroughFrames) {
                me._cycleThroughFrames = {
                    nextTime: 0,
                    adder: 1,
                };
            }

            if (me._cycleThroughFrames.nextTime < time) {
                const { cellNumber } = me.spritesheet;
                const { adder } = me._cycleThroughFrames;

                if (alternateDirection) {
                    if (cellNumber + adder >= maxCells || cellNumber + adder <= 1) {
                        me._cycleThroughFrames.adder *= -1;
                    }
                    me.spritesheet.cellNumber += adder;
                } else {
                    if (cellNumber + adder > maxCells) {
                        me.spritesheet.cellNumber = 1;
                    } else {
                        me.spritesheet.cellNumber += adder;
                    }
                }

                me._cycleThroughFrames.nextTime = time + delay;
            }
        },
    };
}

export default Object2d;
