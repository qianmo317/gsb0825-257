import { Game } from './Game.js';

window.addEventListener('load', function() {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size to full screen
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let game = new Game(canvas.width, canvas.height);
    let lastTime = 0;
    let inputX = canvas.width / 2; // Default to center
    let isGameRunning = false;
    let animationId;
    
    // Keyboard State
    const keys = {
        ArrowLeft: false,
        ArrowRight: false,
        a: false,
        d: false,
        A: false,
        D: false
    };

    // UI Elements
    const startScreen = document.getElementById('start-screen');
    const gameOverScreen = document.getElementById('game-over-screen');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const scoreDisplay = document.getElementById('score-display');
    const levelDisplay = document.getElementById('level-display');
    const finalScoreDisplay = document.getElementById('final-score');
    const pauseBtn = document.getElementById('pause-btn');

    // Input Handling
    pauseBtn.addEventListener('click', (e) => {
        // Prevent focus so spacebar doesn't trigger button click again
        e.target.blur();
        if (isGameRunning && game) {
            game.togglePause();
            pauseBtn.innerText = game.paused ? '▶' : '⏸';
        }
    });

    canvas.addEventListener('click', () => {
        if (isGameRunning && game && game.paused) {
            game.togglePause();
            pauseBtn.innerText = game.paused ? '▶' : '⏸';
        }
    });

    window.addEventListener('keydown', (e) => {
        if (keys.hasOwnProperty(e.key)) {
            keys[e.key] = true;
        }
        if ((e.code === 'Space' || e.key === 'p' || e.key === 'P') && isGameRunning && game) {
            game.togglePause();
            pauseBtn.innerText = game.paused ? '▶' : '⏸';
        }
    });

    window.addEventListener('keyup', (e) => {
        if (keys.hasOwnProperty(e.key)) {
            keys[e.key] = false;
        }
    });

    window.addEventListener('mousemove', (e) => {
        if (isGameRunning) {
            inputX = e.clientX;
        }
    });

    window.addEventListener('touchmove', (e) => {
        if (isGameRunning) {
            inputX = e.touches[0].clientX;
        }
    }, { passive: false }); // passive false to allow preventDefault if needed

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        if (game) {
            game.width = canvas.width;
            game.height = canvas.height;
            game.player.gameWidth = canvas.width;
            game.player.gameHeight = canvas.height;
            game.player.y = canvas.height - 60; // Reset Y position if height changes
        }
    });

    function startGame() {
        startScreen.classList.add('hidden');
        gameOverScreen.classList.add('hidden');
        game = new Game(canvas.width, canvas.height);
        isGameRunning = true;
        lastTime = performance.now();
        animate(lastTime);
    }

    function animate(timeStamp) {
        if (!isGameRunning) return;

        const deltaTime = timeStamp - lastTime;
        lastTime = timeStamp;

        // Handle Keyboard Input
        // Sync inputX with player position to avoid jumps when switching between mouse and keyboard
        // But only if we are using keyboard input, to allow smooth mouse movement
        const moveLeft = keys.ArrowLeft || keys.a || keys.A;
        const moveRight = keys.ArrowRight || keys.d || keys.D;
        
        if (moveLeft || moveRight) {
            // If keyboard is active, base movement on current inputX or playerX?
            // If we use inputX, it might be stale if the player was blocked by a wall.
            // But if we reset to player.x, mouse movement might glitch if mixed.
            // Let's assume inputX tracks the desired position.
            
            // To ensure continuity when switching from mouse to keyboard, inputX is already set by mousemove.
            // But if the player was clamped, inputX might be far away.
            // Let's clamp inputX to the screen bounds every frame just in case
            
            const speed = 0.8 * deltaTime; // Keyboard speed
            
            // If we just started pressing keys, maybe snap inputX to playerX to avoid "teleporting" 
            // if the mouse was left far away? 
            // Actually, mousemove sets inputX. If mouse stops, inputX stays there.
            // So keyboard will start moving from where the mouse left off. That is correct behavior.
            
            if (moveLeft) inputX -= speed;
            if (moveRight) inputX += speed;
            
            // Clamp inputX to keep it reasonable
            inputX = Math.max(0, Math.min(canvas.width, inputX));
        } else {
             // If no keyboard input, and no mouse input (handled by event), 
             // we just keep inputX as is.
             // BUT, if the user was using keyboard, and stopped, inputX stays there.
             // If they then move mouse, inputX jumps to mouse. This is expected for absolute pointing.
             
             // However, there is a case: User moves mouse to left. Player follows.
             // User presses Right Key. InputX increases. Player moves right.
             // User moves mouse again. InputX jumps to mouse.
             // This logic holds up.
             
             // One improvement: Sync inputX to player center if it drifts too far? 
             // No, that fights the mouse.
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        game.update(deltaTime, inputX);
        game.draw(ctx);
        
        // Update UI
        scoreDisplay.innerText = game.score;
        levelDisplay.innerText = game.level;

        if (game.gameOver) {
            endGame();
        } else {
            animationId = requestAnimationFrame(animate);
        }
    }

    function endGame() {
        isGameRunning = false;
        cancelAnimationFrame(animationId);
        finalScoreDisplay.innerText = game.score;
        gameOverScreen.classList.remove('hidden');
    }

    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', startGame);
});
