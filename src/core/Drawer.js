/**
 * TamaGROK - Drawer Class
 * Canvas rendering engine for 2D objects
 * 
 * Dependencies: lerp, clamp, pRandom (for dirty patches)
 */

import { lerp, clamp } from '../utils/math.js';
import { pRandom } from '../utils/random.js';

/**
 * Canvas 2D rendering engine
 * Handles drawing sprites, spritesheets, transformations, and camera
 */
export class Drawer {
    constructor(canvas, optWidth, optHeight) {
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.setAttribute('width', optWidth);
            canvas.setAttribute('height', optHeight);
        }

        this.canvas = canvas;
        this.context = canvas.getContext('2d');
        this.context.fillStyle = 'white';
        this.context.font = '8px Calibri';

        // Disable image smoothing for pixel art
        this.context.msImageSmoothingEnabled = false;
        this.context.mozImageSmoothingEnabled = false;
        this.context.webkitImageSmoothingEnabled = false;
        this.context.imageSmoothingEnabled = false;

        this.bounds = {
            width: optWidth || this.canvas.width,
            height: optHeight || this.canvas.height
        };

        this.objects = [];
        this.cameraPosition = { x: 0, y: 0 };
    }

    /**
     * Draw all objects (or specific array of objects)
     * @param {Object2d[]} objects - Objects to draw (defaults to this.objects)
     * @param {boolean} skipClear - Whether to skip clearing canvas
     * @returns {Drawer} This drawer for chaining
     */
    draw(objects, skipClear) {
        if (!skipClear) this.clear();
        if (!objects) objects = this.objects;

        // Sort by z-index
        objects = objects
            .filter(object => object)
            .sort((a, b) => {
                if ((a.z || 0) === (b.z || 0)) {
                    return (a.localZ || 0) - (b.localZ || 0);
                }
                return (a.z || 0) - (b.z || 0);
            });

        objects.forEach(object => {
            if (!object || object.hidden || object.absHidden) return;

            // Call onDraw callback
            object.onDraw?.(object);

            if (object.invisible) return;

            // Handle percentage-based positions
            if (object.x?.toString().indexOf('%') >= 0) {
                let width = object.spritesheet
                    ? object.spritesheet.cellSize
                    : object.width || object.image.width;
                object.x = this.getRelativePositionX(
                    Number(object.x.toString().slice(0, object.x.toString().length - 1))
                ) - width / 2;
            }
            if (object.y?.toString().indexOf('%') >= 0) {
                let height = object.spritesheet
                    ? object.spritesheet.cellSize
                    : object.height || object.image.height;
                object.y = this.getRelativePositionY(
                    Number(object.y.slice(0, object.y.length - 1))
                ) - height / 2;
            }

            // Calculate final position with camera offset
            let x = object.x + (object.static ? 0 : this.cameraPosition.x);
            let y = object.y + (object.static ? 0 : this.cameraPosition.y);

            if (object.additionalX) x += object.additionalX;
            if (object.additionalY) y += object.additionalY;

            // Round to fix blurriness
            y = Math.round(y);
            x = Math.round(x);

            // Draw the sprite
            // DEBUG: Log para egg object
            if (object.imageSrc?.includes('egg')) {
                console.log('[Drawer.draw] Desenhando egg:', {
                    imageSrc: object.imageSrc,
                    x, y,
                    hidden: object.hidden,
                    invisible: object.invisible,
                    naturalWidth: object.image?.naturalWidth,
                    spritesheet: object.spritesheet
                });
            }
            this._drawSprite(object, x, y);

            // Handle dirty patches effect
            if (object.dirtyPatches) {
                this._drawDirtyPatches(object, x, y);
            }

            // Draw text if present
            if (object.text) {
                this.context.fillText(object.text, x, y);
            }

            // Call late draw callback
            object.onLateDraw?.(object);
        });

        return this;
    }

    /**
     * Internal: Draw a single sprite with all transformations
     */
    _drawSprite(object, x, y) {
        const {
            image,
            spritesheet,
            solidColor,
            inverted,
            upperHalfOffsetY,
            scale,
            width,
            height,
            clipCircle,
            rotation,
            composite,
            opacity,
            filter,
            clip,
        } = object;

        if (!image?.naturalWidth && !solidColor) return;

        const context = this.context;
        context.save();

        const cellSize = spritesheet?.cellSize;
        const spriteWidth = cellSize || width || image.width;
        const spriteHeight = cellSize || height || image.height;
        const spriteCenterX = x + spriteWidth / 2;
        const spriteCenterY = y + spriteHeight / 2;

        // Apply scale
        if (scale) {
            context.translate(spriteCenterX, spriteCenterY);
            context.scale(scale, scale);
            context.translate(-spriteCenterX, -spriteCenterY);
        }

        // Apply rotation
        if (rotation) {
            const rotationRadians = rotation * (Math.PI / 180);
            context.translate(spriteCenterX, spriteCenterY);
            context.rotate(rotationRadians);
            context.translate(-spriteCenterX, -spriteCenterY);
        }

        // Apply circle clip
        if (clipCircle) {
            const radius = Math.min(
                width || image?.width,
                height || image?.height
            ) / 2;
            context.beginPath();
            context.arc(spriteCenterX, spriteCenterY, radius, 0, Math.PI * 2, false);
            context.clip();
        }

        // Apply polygon clip
        if (clip && clip.length === 4) {
            context.beginPath();
            context.moveTo(clip[0][0], clip[0][1]);
            for (let i = 1; i < clip.length; i++) {
                context.lineTo(clip[i][0], clip[i][1]);
            }
            context.closePath();
            context.clip();
        }

        // Apply horizontal flip
        if (inverted) {
            context.scale(-1, 1);
            x = -x - spriteWidth;
        }

        // Apply composite mode
        if (composite) {
            context.globalCompositeOperation = composite ?? "multiply";
        }

        // Apply filter
        if (filter) {
            context.filter = filter;
        }

        // Apply opacity
        if (opacity !== undefined) {
            context.globalAlpha = clamp(opacity, 0, Infinity);
        }

        // Draw the actual image
        if (spritesheet) {
            this._drawSpritesheet(context, image, spritesheet, x, y, upperHalfOffsetY);
        } else if (solidColor) {
            const colorString = `rgb(${solidColor.r}, ${solidColor.g}, ${solidColor.b})`;
            context.fillStyle = colorString;
            context.fillRect(x, y, width || image.width, height || image.height);
        } else {
            context.drawImage(image, x, y, width || image.width, height || image.height);
        }

        context.restore();
    }

    /**
     * Internal: Draw spritesheet with upper/lower half support
     */
    _drawSpritesheet(context, image, spritesheet, x, y, upperHalfOffsetY) {
        const cellNumber = spritesheet.cellNumber - 1;
        const cellSize = spritesheet.cellSize;
        const columns = spritesheet.columns;
        const sx = (cellNumber % columns) * cellSize;
        const sy = Math.floor(cellNumber / columns) * cellSize;

        const upperHalfHeight = Math.round((4 / 5) * cellSize);
        const lowerHalfHeight = cellSize - upperHalfHeight;

        const drawHalf = (half, offsetY) => {
            let dy = y;
            let sh = half === 0 ? upperHalfHeight : lowerHalfHeight;
            let dh = sh;

            if (half === 0 && offsetY) dy += offsetY;

            context.drawImage(
                image,
                sx,
                sy + (half === 0 ? 0 : upperHalfHeight),
                cellSize,
                sh,
                x,
                dy + (half === 0 ? 0 : upperHalfHeight),
                cellSize,
                dh
            );
        };

        drawHalf(0, upperHalfOffsetY); // Upper half with offset
        drawHalf(1); // Lower half
    }

    /**
     * Internal: Draw dirty patches effect
     */
    _drawDirtyPatches(object, x, y) {
        const hCell = object.spritesheet.cellSize / 2;
        this.context.globalCompositeOperation = "multiply";

        pRandom.save();
        pRandom.seed = 1;
        const areas = [];
        for (let i = 0; i < 6; i++) {
            areas.push([
                hCell - pRandom.getIntBetween(-6, 6),
                hCell - pRandom.getIntBetween(-6, 6),
                pRandom.getIntBetween(1, 6)
            ]);
        }
        pRandom.load();

        areas.forEach(area => {
            this.context.beginPath();
            this.context.arc(
                x + area[0],
                y + object.upperHalfOffsetY + area[1],
                area[2],
                0,
                2 * Math.PI,
                false
            );
            this.context.fillStyle = 'rgba(124, 55, 29, 0.6)';
            this.context.fill();
            this.context.lineWidth = 0;
        });

        this.context.globalCompositeOperation = 'source-over';
    }

    /**
     * Pixelate the canvas (for transitions)
     */
    pixelate() {
        const w = this.bounds.width * 0.4;
        const h = this.bounds.height * 0.4;
        this.context.drawImage(this.canvas, 0, 0, w, h);
        this.context.drawImage(this.canvas, 0, 0, w, h, 0, 0, this.bounds.width, this.bounds.height);
    }

    /**
     * Draw a single entity immediately
     */
    drawImmediate(entity) {
        if (entity.image) {
            let img = new Image();
            img.src = entity.image;
            entity.image = img;
        }
        this.draw([entity], true);
    }

    /**
     * Clear the canvas
     */
    clear() {
        this.context.clearRect(0, 0, this.bounds.width, this.bounds.height);
    }

    /**
     * Get X position from percentage
     */
    getRelativePositionX(percent) {
        return percent / 100 * this.bounds.width;
    }

    /**
     * Get Y position from percentage
     */
    getRelativePositionY(percent) {
        return percent / 100 * this.bounds.height;
    }

    /**
     * Add object to drawer
     * @returns {number} Object's drawer ID
     */
    addObject(object) {
        let id = this.objects.push(object);
        object.drawerId = id - 1;
        return object.drawerId;
    }

    /**
     * Remove object from drawer
     */
    removeObject(object) {
        if (!object || object.drawerId === undefined) {
            return console.log('no drawer id, cant remove', object);
        }

        this.objects[object.drawerId] = null;
        object.isRemoved = true;

        // Remove children
        this.objects.forEach(otherObject => {
            if (otherObject?.parent?.drawerId === object.drawerId) {
                this.removeObject(otherObject);
            }
        });
    }

    /**
     * Set camera position
     */
    setCameraPosition(x, y, lerpSpeed) {
        const targetX = x ?? this.cameraPosition.x;
        const targetY = y ?? this.cameraPosition.y;

        if (lerpSpeed) {
            this.setCameraPosition(
                lerp(this.cameraPosition.x, targetX, lerpSpeed),
                lerp(this.cameraPosition.y, targetY, lerpSpeed)
            );
            return;
        }

        this.cameraPosition.x = targetX;
        this.cameraPosition.y = targetY;
    }

    /**
     * Select objects by selector string
     */
    selectObjects(selector) {
        return this.objects.filter(object => object?.selector === selector);
    }
}

export default Drawer;
