import { Entity } from './Entity.js';

export class Buff extends Entity {
    constructor(x, y, type, value, hp, speed) {
        // Buffs are usually blue or green
        let color = '#00ffff';
        if (type === 'DAMAGE') color = '#ff00ff';
        if (type === 'MULTISHOT') color = '#ffff00';
        if (type === 'PIERCE') color = '#ffffff';
        
        super(x, y, 60, 60, color, speed);
        this.type = type; // 'DAMAGE', 'FIRE_RATE', 'MULTISHOT', 'BULLET_SPEED'
        this.value = value;
        this.hp = hp;
        this.maxHp = hp;
    }

    update(deltaTime) {
        this.y += this.speed * deltaTime;
    }

    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp > 0) {
            return false; // Still intact
        }
        this.markedForDeletion = true;
        return true; // Destroyed, buff should apply
    }

    draw(ctx) {
        // Draw a circle for buffs
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
        ctx.fill();

        // Draw Text
        ctx.fillStyle = 'black';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        let text = "";
        if (this.type === 'DAMAGE') text = `攻击 +${this.value}`;
        else if (this.type === 'FIRE_RATE') text = `射速 +${this.value}`;
        else if (this.type === 'MULTISHOT') text = `多重 +${this.value}`;
        else if (this.type === 'GIANT') text = `巨型`;
        else if (this.type === 'PIERCE') text = `穿透 +1`;
        
        ctx.fillText(text, this.x + this.width / 2, this.y + this.height / 2 + 4);

        // Draw HP
        ctx.fillStyle = 'white';
        ctx.fillText(this.hp, this.x + this.width / 2, this.y - 5);
    }
}
