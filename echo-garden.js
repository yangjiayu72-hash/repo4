// Echo Garden - Interactive Flower Scene
// Canvas setup
const canvas = document.getElementById('gardenCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = 900;
canvas.height = 700;

// Audio context for sound effects
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

// Particle class for bloom effects
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
        this.life = 1.0;
        this.color = color;
        this.size = Math.random() * 3 + 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.1; // gravity
        this.life -= 0.015;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Ripple effect class
class Ripple {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 0;
        this.maxRadius = 80;
        this.alpha = 1;
    }

    update() {
        this.radius += 2;
        this.alpha = 1 - (this.radius / this.maxRadius);
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha * 0.5;
        ctx.strokeStyle = '#88ccff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    isDone() {
        return this.radius >= this.maxRadius;
    }
}

// Flower class
class Flower {
    constructor(x, y, size, color, isCenterFlower = false) {
        this.x = x;
        this.y = y;
        this.baseSize = size;
        this.size = size;
        this.color = color;
        this.isCenterFlower = isCenterFlower;
        this.rotation = 0;
        this.bloomProgress = 0;
        this.hoverProgress = 0;
        this.glowIntensity = isCenterFlower ? 0.8 : 0;
        this.petalCount = isCenterFlower ? 12 : 8;
        this.targetRotation = 0;
        this.isDragging = false;
        this.lastRotation = 0;
    }

    isPointInside(px, py) {
        const dx = px - this.x;
        const dy = py - this.y;
        return Math.sqrt(dx * dx + dy * dy) < this.size;
    }

    bloom() {
        this.bloomProgress = 1;
    }

    setHover(isHovered) {
        this.hoverProgress = isHovered ? 1 : 0;
    }

    update() {
        // Smooth bloom animation
        if (this.bloomProgress > 0) {
            this.bloomProgress *= 0.95;
        }

        // Smooth rotation
        if (Math.abs(this.targetRotation - this.rotation) > 0.01) {
            this.rotation += (this.targetRotation - this.rotation) * 0.1;
        }

        // Update glow for non-center flowers when hovered
        if (!this.isCenterFlower) {
            this.glowIntensity += (this.hoverProgress - this.glowIntensity) * 0.1;
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Draw glow
        if (this.glowIntensity > 0) {
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size * 1.5);
            gradient.addColorStop(0, `rgba(${this.getRGB()}, ${this.glowIntensity * 0.3})`);
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(0, 0, this.size * 1.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw petals
        const petalLength = this.size + (this.bloomProgress * 20) + (this.hoverProgress * 15);
        const petalWidth = this.size * 0.4;

        for (let i = 0; i < this.petalCount; i++) {
            const angle = (Math.PI * 2 * i) / this.petalCount;

            ctx.save();
            ctx.rotate(angle);

            // Petal
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, petalLength, petalLength);
            gradient.addColorStop(0, this.color);
            gradient.addColorStop(1, this.darkenColor(this.color, 0.6));

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.ellipse(0, petalLength / 2, petalWidth, petalLength, 0, 0, Math.PI * 2);
            ctx.fill();

            // Petal outline
            ctx.strokeStyle = this.darkenColor(this.color, 0.4);
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.restore();
        }

        // Draw center
        const centerGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size * 0.5);
        centerGradient.addColorStop(0, '#fff8dc');
        centerGradient.addColorStop(1, '#ffd700');
        ctx.fillStyle = centerGradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Center details
        ctx.fillStyle = '#ff8c00';
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const x = Math.cos(angle) * this.size * 0.2;
            const y = Math.sin(angle) * this.size * 0.2;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    getRGB() {
        // Extract RGB values from hex color
        const hex = this.color.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        return `${r}, ${g}, ${b}`;
    }

    darkenColor(color, factor) {
        const hex = color.replace('#', '');
        const r = Math.floor(parseInt(hex.substr(0, 2), 16) * factor);
        const g = Math.floor(parseInt(hex.substr(2, 2), 16) * factor);
        const b = Math.floor(parseInt(hex.substr(4, 2), 16) * factor);
        return `rgb(${r}, ${g}, ${b})`;
    }
}

// Game state
const flowers = [];
const particles = [];
const ripples = [];
let hoveredFlower = null;
let draggedFlower = null;
let spacePressed = false;
let lightBeamIntensity = 0;

// Initialize flowers
function initFlowers() {
    // Center large flower
    const centerFlower = new Flower(
        canvas.width / 2,
        canvas.height / 2,
        60,
        '#ff69b4',
        true
    );
    flowers.push(centerFlower);

    // Six surrounding smaller flowers
    const radius = 200;
    const colors = ['#ff1493', '#ff6347', '#ffa500', '#ffff00', '#98fb98', '#87ceeb'];

    for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
        const x = canvas.width / 2 + Math.cos(angle) * radius;
        const y = canvas.height / 2 + Math.sin(angle) * radius;
        flowers.push(new Flower(x, y, 40, colors[i], false));
    }
}

// Create particles when flower blooms
function createBloomParticles(flower) {
    const particleCount = 30;
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle(flower.x, flower.y, flower.color));
    }
}

// Create ripple effect
function createRipple(x, y) {
    ripples.push(new Ripple(x, y));
}

// Play sound for rotation
function playRotationSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Soft, soothing tone
    oscillator.frequency.setValueAtTime(440 + Math.random() * 200, audioContext.currentTime);
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

// Draw light beam effect
function drawLightBeam() {
    if (lightBeamIntensity <= 0) return;

    ctx.save();

    // Draw radial light beams from center
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12;
        const gradient = ctx.createLinearGradient(
            centerX,
            centerY,
            centerX + Math.cos(angle) * canvas.width,
            centerY + Math.sin(angle) * canvas.height
        );

        gradient.addColorStop(0, `rgba(255, 255, 200, ${lightBeamIntensity * 0.3})`);
        gradient.addColorStop(0.5, `rgba(255, 255, 150, ${lightBeamIntensity * 0.1})`);
        gradient.addColorStop(1, 'rgba(255, 255, 100, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, canvas.width, angle - 0.1, angle + 0.1);
        ctx.closePath();
        ctx.fill();
    }

    ctx.restore();
}

// Draw energy waves
function drawEnergyWaves() {
    if (lightBeamIntensity <= 0) return;

    const time = Date.now() / 1000;

    flowers.forEach(flower => {
        for (let i = 0; i < 3; i++) {
            const offset = i * 0.5;
            const radius = (Math.sin(time * 2 + offset) * 0.5 + 0.5) * 40 + 30;

            ctx.save();
            ctx.globalAlpha = lightBeamIntensity * 0.3;
            ctx.strokeStyle = '#ffff99';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(flower.x, flower.y, radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    });
}

// Mouse event handlers
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    flowers.forEach(flower => {
        if (flower.isPointInside(x, y)) {
            flower.bloom();
            createBloomParticles(flower);
        }
    });
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Handle dragging
    if (draggedFlower) {
        draggedFlower.x = x;
        draggedFlower.y = y;

        // Calculate rotation based on movement
        const dx = e.movementX;
        const dy = e.movementY;
        const rotationDelta = (dx + dy) * 0.02;
        draggedFlower.targetRotation += rotationDelta;

        // Play sound if rotation is significant
        if (Math.abs(rotationDelta) > 0.05) {
            playRotationSound();
        }

        return;
    }

    // Handle hover
    let foundHover = false;
    flowers.forEach(flower => {
        if (flower.isPointInside(x, y)) {
            if (hoveredFlower !== flower) {
                hoveredFlower = flower;
                createRipple(flower.x, flower.y);
            }
            flower.setHover(true);
            foundHover = true;
        } else {
            flower.setHover(false);
        }
    });

    if (!foundHover) {
        hoveredFlower = null;
    }
});

canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicking on a small flower (not center)
    for (let i = 1; i < flowers.length; i++) {
        if (flowers[i].isPointInside(x, y)) {
            draggedFlower = flowers[i];
            draggedFlower.isDragging = true;
            canvas.style.cursor = 'grabbing';
            break;
        }
    }
});

canvas.addEventListener('mouseup', () => {
    if (draggedFlower) {
        draggedFlower.isDragging = false;
        draggedFlower = null;
        canvas.style.cursor = 'pointer';
    }
});

canvas.addEventListener('mouseleave', () => {
    if (draggedFlower) {
        draggedFlower.isDragging = false;
        draggedFlower = null;
        canvas.style.cursor = 'pointer';
    }

    flowers.forEach(flower => flower.setHover(false));
    hoveredFlower = null;
});

// Keyboard event handlers
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !spacePressed) {
        e.preventDefault();
        spacePressed = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        spacePressed = false;
    }
});

// Animation loop
function animate() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update light beam intensity
    if (spacePressed) {
        lightBeamIntensity = Math.min(lightBeamIntensity + 0.05, 1);
    } else {
        lightBeamIntensity = Math.max(lightBeamIntensity - 0.05, 0);
    }

    // Draw light beam
    drawLightBeam();

    // Draw energy waves
    drawEnergyWaves();

    // Update and draw ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].update();
        ripples[i].draw();
        if (ripples[i].isDone()) {
            ripples.splice(i, 1);
        }
    }

    // Update and draw flowers
    flowers.forEach(flower => {
        flower.update();
        flower.draw();
    });

    // Update and draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}

// Initialize and start
initFlowers();
animate();

console.log('🌸 Echo Garden initialized! Interact with the flowers to see the magic ✨');
