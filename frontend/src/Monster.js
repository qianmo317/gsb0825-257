import { Entity } from './Entity.js';

export class Monster extends Entity {
    constructor(x, y, hp, speed, level) {
        // Random color based on level difficulty (red -> purple -> black)
        const hue = Math.max(0, 360 - level * 10);
        const color = `hsl(${hue}, 100%, 50%)`;
        
        super(x, y, 40, 40, color, speed);
        this.hp = hp;
        this.maxHp = hp;
        this.level = level;
    }

    update(deltaTime) {
        this.y += this.speed * deltaTime;
        if (this.y > 2000) { // Safety cleanup if it goes way off screen
            this.markedForDeletion = true;
        }
    }

    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.markedForDeletion = true;
            return true; // Died
        }
        return false; // Still alive
    }

    draw(ctx) {
        // Draw Monster (Ghost/Slime shape)
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        const radius = this.width / 2;

        ctx.fillStyle = this.color;
        
        // Body (Ghost shape)
        ctx.beginPath();
        // Top semicircle
        ctx.arc(centerX, centerY - 5, radius, Math.PI, 0); 
        // Bottom wavy part
        ctx.lineTo(this.x + this.width, this.y + this.height);
        // Wavy feet
        const waveCount = 3;
        const waveWidth = this.width / waveCount;
        for (let i = 1; i <= waveCount; i++) {
            const wx = this.x + this.width - i * waveWidth;
            const wy = this.y + this.height - (i % 2 === 0 ? 5 : 0); // Alternate height
            ctx.lineTo(wx + waveWidth / 2, this.y + this.height - 5);
            ctx.lineTo(wx, this.y + this.height);
        }
        ctx.lineTo(this.x, centerY - 5);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'black';
        ctx.stroke();

        // Eyes (Angry)
        ctx.fillStyle = 'white';
        const eyeOffsetX = 8;
        const eyeOffsetY = -5;
        const eyeRadius = 6;
        
        // Left Eye
        ctx.beginPath();
        ctx.arc(centerX - eyeOffsetX, centerY + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Right Eye
        ctx.beginPath();
        ctx.arc(centerX + eyeOffsetX, centerY + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
        ctx.fill();

        // Pupils (Black)
        ctx.fillStyle = 'black';
        const pupilRadius = 2;
        
        // Left Pupil
        ctx.beginPath();
        ctx.arc(centerX - eyeOffsetX, centerY + eyeOffsetY, pupilRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Right Pupil
        ctx.beginPath();
        ctx.arc(centerX + eyeOffsetX, centerY + eyeOffsetY, pupilRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Angry Eyebrows
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        
        // Left Eyebrow
        ctx.beginPath();
        ctx.moveTo(centerX - eyeOffsetX - 5, centerY + eyeOffsetY - 8);
        ctx.lineTo(centerX - eyeOffsetX + 5, centerY + eyeOffsetY - 4);
        ctx.stroke();

        // Right Eyebrow
        ctx.beginPath();
        ctx.moveTo(centerX + eyeOffsetX + 5, centerY + eyeOffsetY - 8);
        ctx.lineTo(centerX + eyeOffsetX - 5, centerY + eyeOffsetY - 4);
        ctx.stroke();


        // Draw HP
        ctx.fillStyle = 'white';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        // Draw text stroke for better visibility
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 3;
        ctx.strokeText(this.hp, centerX, this.y - 10);
        ctx.fillText(this.hp, centerX, this.y - 10);
    }
}
