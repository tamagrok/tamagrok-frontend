/**
 * TamaGROK - TimelineDirector Class
 * Animation and cutscene director for pet interactions
 * 
 * Dependencies: App (global), Pet, Object2d, clamp, lerp
 */

import { clamp } from '../utils/math.js';
import { lerp } from '../utils/math.js';

/**
 * TimelineDirector - Controls animated sequences and cutscenes
 * Used for NPC interactions, story moments, and visual effects
 */
export class TimelineDirector {
    registeredDrawEvents = [];

    constructor(actor, config = {}) {
        const App = globalThis.App;
        this.actor = actor;
        this.actor.triggerScriptedState('idle', App?.INF || 999999999, false, true, config.onEnd, config.driverFn);
        this.actor.stopMove();
    }

    /**
     * Move actor to a position
     */
    moveTo = ({ x, y, speed = 0.15, endState = 'idle', disableMoveAnimation }) => {
        return new Promise(resolve => {
            const App = globalThis.App;

            if (!this.actor) return resolve();

            this.actor.scriptedEventDriverFn = (me) => {
                if (!disableMoveAnimation) {
                    me.setState(me.isMoving ? 'moving' : endState);
                }
                if (!me.isMoving) {
                    me.speedOverride = false;
                    resolve();
                    me.scriptedEventDriverFn = false;
                }
            };

            if (typeof x === 'string') {
                const percent = parseFloat(x);
                x = App?.drawer?.getRelativePositionX(percent) - (this.getSize() / 2);
            }

            this.actor.targetX = x;
            this.actor.targetY = y;
            this.actor.speedOverride = speed;
        });
    }

    /**
     * Set actor position instantly
     */
    setPosition = ({ x, y }) => {
        if (!this.actor) return;
        if (x) this.actor.x = x;
        if (y) this.actor.y = y;
    }

    /**
     * Set actor animation state
     */
    setState = (state) => this.actor?.setState?.(state);

    /**
     * Set actor facing direction
     */
    lookAt = (direction) => this.actor && (this.actor.inverted = direction);

    /**
     * Release control of actor and cleanup
     */
    release = () => {
        const App = globalThis.App;

        if (!this.actor) return;

        this.released = true;
        this.actor.stopScriptedState();
        this.actor = false;
        this.registeredDrawEvents.forEach(e => App?.unregisterOnDrawEvent?.(e));
    }

    /**
     * Remove actor from scene
     */
    remove = () => this.actor?.removeObject();

    /**
     * Get actor position
     */
    getPosition = (axis) => {
        if (axis === 'y') return this.actor?.y;
        return this.actor?.x;
    }

    /**
     * Get actor size
     */
    getSize = () => this.actor?.spritesheet?.cellSize || 32;

    /**
     * Bobbing/bouncing animation
     */
    bob = ({
        speed = 0.011,
        strength = 5,
        maxCycles = 3,
        animation = 'cheering',
        landAnimation,
        sound
    } = {}) => {
        if (!landAnimation) landAnimation = animation;

        return new Promise(resolve => {
            const App = globalThis.App;

            if (!this.actor) return resolve();

            const defaultY = this.actor.y;
            const actor = this.actor;

            let animationFloat = 0,
                currentCycles = 0,
                cycleCounted = false;

            const drawEvent = App?.registerOnDrawEvent?.(() => {
                if (!actor) App?.unregisterOnDrawEvent?.(drawEvent);

                const deltaTime = App?.deltaTime || 16;
                animationFloat += speed * deltaTime;
                const finalAnimationFloat = clamp(Math.sin(animationFloat), 0, 999);

                if (finalAnimationFloat > 0) {
                    cycleCounted = false;
                    actor.setState(animation);
                } else {
                    if (!cycleCounted) {
                        cycleCounted = true;
                        currentCycles++;
                        if (sound) App?.playSound?.(sound, true);
                    }
                    actor.setState(landAnimation);
                    if (currentCycles >= maxCycles) {
                        actor.y = defaultY;
                        App?.unregisterOnDrawEvent?.(drawEvent);
                        resolve();
                    }
                }
                actor.y = defaultY - (finalAnimationFloat * strength);
            });

            if (drawEvent) this.registeredDrawEvents.push(drawEvent);
        });
    }

    /**
     * Show thought bubble
     */
    think = (...args) => this.actor?.showThought?.(...args);

    /**
     * Resize actor with animation
     */
    resize = ({ target, speed = 0.005, timeout = 1000 } = {}) => {
        return new Promise(resolve => {
            const App = globalThis.App;
            const { actor } = this;

            let drawEvent;

            const end = () => {
                App?.unregisterOnDrawEvent?.(drawEvent);
                actor.scale = target;
                drawEvent = null;
                resolve();
            };

            setTimeout(() => {
                if (drawEvent) end();
            }, timeout);

            drawEvent = App?.registerOnDrawEvent?.(() => {
                const deltaTime = App?.deltaTime || 16;
                actor.scale = lerp(actor.scale, target, speed * deltaTime);
                if (actor.scale.toFixed(2) === target) end();
            });
        });
    }

    /**
     * Fade actor in/out
     */
    fade = ({ target, speed = 0.005, timeout = 1000, from = this.actor.opacity } = {}) => {
        const defaultOpacity = this.actor.opacity || 1;
        this.actor.opacity = from;

        return new Promise(resolve => {
            const App = globalThis.App;
            const { actor } = this;

            let drawEvent;

            const end = () => {
                App?.unregisterOnDrawEvent?.(drawEvent);
                actor.opacity = defaultOpacity;
                drawEvent = null;
                resolve();
            };

            setTimeout(() => {
                if (drawEvent) end();
            }, timeout);

            drawEvent = App?.registerOnDrawEvent?.(() => {
                const deltaTime = App?.deltaTime || 16;
                actor.opacity = lerp((actor.opacity || 1), target, speed * deltaTime);
                if (actor.opacity.toFixed(2) === target) end();
            });
        });
    }

    /**
     * Jump to position with arc
     */
    jumpTo = ({ x, y, curve = 0.5, speed = 0.02, endState = 'idle', animation = 'jumping' }) => {
        return new Promise(resolve => {
            const App = globalThis.App;

            if (!this.actor) return resolve();

            const actor = this.actor;
            const startX = actor.x;
            const startY = actor.y;

            if (typeof x === 'string') {
                const percent = parseFloat(x);
                x = App?.drawer?.getRelativePositionX(percent) - (this.getSize() / 2);
            }
            if (typeof y === 'string') {
                const percent = parseFloat(y);
                y = App?.drawer?.getRelativePositionY(percent) - (this.getSize() / 2);
            }

            let progress = 0;

            const drawEvent = App?.registerOnDrawEvent?.(() => {
                if (!actor) {
                    App?.unregisterOnDrawEvent?.(drawEvent);
                    return;
                }

                const deltaTime = App?.deltaTime || 16;
                progress += speed * deltaTime;

                if (progress >= 1) {
                    actor.x = x;
                    actor.y = y;
                    actor.setState(endState);
                    App?.unregisterOnDrawEvent?.(drawEvent);
                    resolve();
                    return;
                }

                const nx = lerp(startX, x, progress);
                const ny = lerp(startY, y, progress);

                const arc = Math.sin(progress * Math.PI) * curve * this.getSize();
                actor.x = nx;
                actor.y = ny - arc;

                actor.setState(animation);
            });

            if (drawEvent) this.registeredDrawEvents.push(drawEvent);
        });
    }

    /**
     * Wait for milliseconds
     */
    static wait = (...args) => globalThis.App?.wait?.(...args) || new Promise(r => setTimeout(r, args[0]));
}

export default TimelineDirector;
