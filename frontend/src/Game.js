import { Player } from './Player.js';
import { Monster } from './Monster.js';
import { Buff } from './Buff.js';

export class Game {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.player = new Player(width, height);
        this.bullets = [];
        this.enemies = [];
        this.buffs = [];
        
        this.score = 0;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        
        this.enemySpawnTimer = 0;
        this.enemySpawnInterval = 1000; // Start with 1s
        
        this.gameTime = 0;
    }

    update(deltaTime, inputX) {
        if (this.gameOver) return;
        if (this.paused) return;
        
        this.gameTime += deltaTime;
        
        // Update Player
        this.player.update(deltaTime, inputX, this.gameTime);
        
        // Add new bullets from player
        // The player manages its own bullet creation, we just need to grab them into the game world
        // Actually, in Player.js I pushed to this.bullets. I should probably move them to Game.bullets
        // Or better, let Player return new bullets.
        // For now, let's just copy them out
        while (this.player.bullets.length > 0) {
            this.bullets.push(this.player.bullets.pop());
        }

        // Update Bullets
        this.bullets.forEach(bullet => bullet.update(deltaTime));
        this.bullets = this.bullets.filter(bullet => !bullet.markedForDeletion);

        // Update Enemies
        this.enemies.forEach(enemy => enemy.update(deltaTime));
        
        // Update Buffs
        this.buffs.forEach(buff => buff.update(deltaTime));

        // Collision Detection
        this.checkCollisions();

        // Spawning
        this.handleSpawning(deltaTime);

        // Level Progression
        // Simple progression: Level up every 10 seconds or every X score?
        // User said "100 levels". Let's say every 10 enemies killed or just time based.
        // Let's do time based for smoother flow. Every 10 seconds level up.
        // Or better: Waves.
        
        // Let's just increase level slowly based on score or time.
        // Let's go with Score based: Level = 1 + Math.floor(Score / 100)
        // Or just Time: Level = 1 + Math.floor(this.gameTime / 10000)
    }

    handleSpawning(deltaTime) {
        this.enemySpawnTimer += deltaTime;
        if (this.enemySpawnTimer > this.enemySpawnInterval) {
            this.enemySpawnTimer = 0;
            this.spawnWave();
        }
    }

    spawnWave() {
        // Randomly decide to spawn Enemy or Buff
        // Higher level -> More enemies, more HP
        
        const laneCount = 5;
        const laneWidth = this.width / laneCount;
        
        // Try to spawn something in each lane with some probability
        for (let i = 0; i < laneCount; i++) {
            if (Math.random() < 0.3 + (this.level * 0.01)) { // 30% chance per lane, increases with level
                const x = i * laneWidth + (laneWidth - 60) / 2; // Adjusted for 60px width (was 40)
                const y = -60; // Adjusted for height
                
                // 10% chance for Buff, 90% Enemy
                if (Math.random() < 0.2) { // Increased to 20%
                    this.spawnBuff(x, y);
                } else {
                    this.spawnEnemy(x, y);
                }
            }
        }
        
        // Decrease spawn interval slightly as level goes up, capped at 500ms
        this.enemySpawnInterval = Math.max(500, 1000 - this.level * 5);
    }

    spawnEnemy(x, y) {
        const speed = 0.1 + (this.level * 0.01);
        const hp = 2 + Math.floor(this.level * 1.5); 
        this.enemies.push(new Monster(x, y, hp, speed, this.level));
    }

    spawnBuff(x, y) {
        const speed = 0.1;
        const hp = 5 + this.level; // Harder to get buffs later? Or fixed? Let's scale slightly.
        
        const types = ['DAMAGE', 'MULTISHOT', 'FIRE_RATE', 'GIANT', 'PIERCE'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        let value = 1;
        if (type === 'FIRE_RATE') value = 50; // Reduce ms
        
        this.buffs.push(new Buff(x, y, type, value, hp, speed));
    }

    checkCollisions() {
        // Bullets vs Enemies/Buffs
        for (const bullet of this.bullets) {
            // Vs Enemies
            for (const enemy of this.enemies) {
                if (!enemy.markedForDeletion && bullet.collidesWith(enemy)) {
                    if (bullet.hitIds.includes(enemy.id)) continue;

                    bullet.hitIds.push(enemy.id);

                    if (!enemy.takeDamage(bullet.damage)) {
                        // takeDamage 返回 false 表示怪物被击杀，此时才加分
                        this.score += 10;
                        this.checkLevelUp();
                    }
                    
                    if (bullet.piercing > 0) {
                        bullet.piercing--;
                    } else {
                        bullet.markedForDeletion = true;
                        break; // Bullet hits one thing and dies
                    }
                }
            }
            if (bullet.markedForDeletion) continue;

            // Vs Buffs
            for (const buff of this.buffs) {
                if (!buff.markedForDeletion && bullet.collidesWith(buff)) {
                    if (bullet.hitIds.includes(buff.id)) continue;

                    bullet.hitIds.push(buff.id);

                    if (!buff.takeDamage(bullet.damage)) {
                        // takeDamage 返回 false 表示道具被击碎，此时才生效
                        this.player.applyBuff(buff.type, buff.value);
                    }

                    if (bullet.piercing > 0) {
                        bullet.piercing--;
                    } else {
                        bullet.markedForDeletion = true;
                        break;
                    }
                }
            }
        }

        // Player vs Enemies/Buffs (Game Over)
        const playerHitbox = {
            x: this.player.x + 10,
            y: this.player.y + 10,
            width: this.player.width - 20,
            height: this.player.height - 20
        }; // Slightly smaller hitbox for fairness

        for (const enemy of this.enemies) {
            if (!enemy.markedForDeletion && this.checkCollision(playerHitbox, enemy)) {
                this.gameOver = true;
            }
        }

        for (const buff of this.buffs) {
            if (!buff.markedForDeletion && this.checkCollision(playerHitbox, buff)) {
                 this.gameOver = true;
            }
        }
        
        // Cleanup
        this.enemies = this.enemies.filter(e => !e.markedForDeletion);
        this.buffs = this.buffs.filter(b => !b.markedForDeletion);
    }
    
    checkCollision(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    }

    checkLevelUp() {
        // Level up every 100 points
        const newLevel = 1 + Math.floor(this.score / 100);
        if (newLevel > this.level) {
            this.level = newLevel;
            // Maybe heal player or something? But player has no HP (1 hit KO)
        }
    }

    togglePause() {
        if (!this.gameOver) {
            this.paused = !this.paused;
        }
    }

    draw(ctx) {
        this.player.draw(ctx);
        this.bullets.forEach(b => b.draw(ctx));
        this.enemies.forEach(e => e.draw(ctx));
        this.buffs.forEach(b => b.draw(ctx));

        if (this.paused) {
            ctx.save();
            // Darker overlay
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, this.width, this.height);
            
            ctx.fillStyle = 'white';
            ctx.font = 'bold 40px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('游戏暂停', this.width / 2, this.height / 2);
            
            ctx.font = '20px Arial';
            ctx.fillText('按空格键或点击屏幕继续', this.width / 2, this.height / 2 + 50);
            ctx.restore();
        }
    }
}
