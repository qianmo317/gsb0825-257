import { Entity } from './Entity.js';

export class Bullet extends Entity {
    constructor(x, y, width, height, damage, speed, color = '#ffff00', piercing = 0) {
        super(x, y, width, height, color, speed);
        this.damage = damage;
        this.piercing = piercing;
        this.hitIds = []; // Track entities hit to avoid multi-hit per bullet
    }

    update(deltaTime) {
        this.y -= this.speed * deltaTime;
        if (this.y + this.height < 0) {
            this.markedForDeletion = true;
        }
    }
}
