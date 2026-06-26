const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spinBtn');
const winSound = document.getElementById('winSound');
const loseSound = document.getElementById('loseSound');

// Intro Animation Logic
document.addEventListener('DOMContentLoaded', () => {
    const flyBall = document.getElementById('flyBall');
    const mainGame = document.getElementById('mainGame');
    
    setTimeout(() => {
        // Start roll and morph animation
        flyBall.classList.add('shoot');
        
        // At 1.5s (when ball starts scaling and fading out), fade in the game
        setTimeout(() => {
            mainGame.style.opacity = '1';
            mainGame.style.transition = 'opacity 1s ease-in';
            // Le son (bgMusic) ne démarrera que lorsque l'utilisateur cliquera sur "TOURNER" 
            // ou appuiera sur Espace, pour éviter les blocages du navigateur (Autoplay Policy).
        }, 1500);

        // Remove ball from DOM after animation completes (2.5s)
        setTimeout(() => {
            flyBall.style.display = 'none';
        }, 2500);
        
    }, 300); 
});

// Audio Context for spinning tick sound
let audioCtx;

const bgMusic = document.getElementById('bgMusic');
let isMusicPlaying = false;

function startMusic() {
    if (bgMusic) {
        bgMusic.volume = 0.6; // Not too loud
        if (bgMusic.paused || !isMusicPlaying) {
            bgMusic.play().catch(e => console.log("Audio blocked by browser:", e));
            isMusicPlaying = true;
        }
    }
}

function playTick() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.05);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
    } catch (e) {
        console.log("Audio not supported or blocked");
    }
}

const segments = [
    { id: 'maillot', text: 'Maillot', color: '#10b981', resultText: 'Bravo ! Vous avez remporté le Maillot officiel Maroc !', type: 'win', imageSrc: 'T-shirt Puma.png' },
    { id: 'perdu', text: 'Perdu', color: '#1d4ed8', resultText: 'Oups... Vous avez perdu. Une prochaine fois peut-être !', type: 'lose' },
    { id: 'casquette', text: 'Casquette', color: '#7e22ce', resultText: 'Excellent ! Vous repartez avec une Casquette Maroc !', type: 'win', imageSrc: 'Casquette.png' },
    { id: 'relance', text: 'Relancer', color: '#2563eb', resultText: 'RELANCE ! Le joueur rejoue immédiatement.', type: 'relance' },
    { id: 'echarpe', text: 'Echarpe', color: '#10b981', resultText: 'Super ! L\'Echarpe Maroc est à vous !', type: 'win', imageSrc: 'Echarpe.png' },
    { id: 'perdu', text: 'Perdu', color: '#1d4ed8', resultText: 'Oups... Vous avez perdu. Une prochaine fois peut-être !', type: 'lose' },
    { id: 'eventail', text: 'Eventail', color: '#7e22ce', resultText: 'Magnifique ! Vous gagnez un Eventail Maroc !', type: 'win', imageSrc: 'Eventail.png' },
    { id: 'relance', text: 'Relancer', color: '#2563eb', resultText: 'RELANCE ! Le joueur rejoue immédiatement.', type: 'relance' }
];

// 35 Tirages possibles (Système de Stock Persistant)
const defaultStock = {
    maillot: 1,
    casquette: 6,
    echarpe: 5,
    eventail: 3,
    perdu: 15,
    relance: 5
};

let currentStock;
let spinCount = 0;

const savedStock = localStorage.getItem('mobiWheelStock');
if (savedStock) {
    currentStock = JSON.parse(savedStock);
    spinCount = parseInt(localStorage.getItem('mobiSpinCount')) || 0;
} else {
    currentStock = { ...defaultStock };
    localStorage.setItem('mobiWheelStock', JSON.stringify(currentStock));
    localStorage.setItem('mobiSpinCount', '0');
}

const loadedImages = {};
let imagesToLoad = 0;

segments.forEach(seg => {
    if (seg.imageSrc) {
        imagesToLoad++;
        const img = new Image();
        img.src = seg.imageSrc;
        img.onload = () => {
            loadedImages[seg.text] = img;
            imagesToLoad--;
            if (imagesToLoad === 0) drawWheel();
        };
        img.onerror = () => {
            imagesToLoad--;
            if (imagesToLoad === 0) drawWheel();
        }
    }
});

const numSegments = segments.length;
const arc = Math.PI * 2 / numSegments;
let currentRotation = 0;
let isSpinning = false;

function drawWheel() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2 - 25; 
    
    for (let i = 0; i < numSegments; i++) {
        const angle = i * arc;
        
        ctx.beginPath();
        ctx.fillStyle = segments[i].color;
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, angle, angle + arc, false);
        ctx.fill();
        
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(angle + arc / 2);
        
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 4;
        
        if (segments[i].type === 'win') {
            if (segments[i].imageSrc && loadedImages[segments[i].text]) {
                const img = loadedImages[segments[i].text];
                ctx.drawImage(img, radius - 140, -45, 90, 90);
            } else {
                ctx.font = "bold 24px Outfit, sans-serif";
                ctx.fillText(segments[i].text, radius - 30, 8);
            }
        } else {
            ctx.font = "900 22px Outfit, sans-serif";
            ctx.fillText(segments[i].text, radius - 30, 8);
        }
        
        ctx.restore();
    }
    
    // Draw thick blue border with 3D edges
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.lineWidth = 30;
    ctx.strokeStyle = '#004de6'; // Bright vibrant blue
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 15, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#002880'; // Inner dark shadow
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 15, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#3377ff'; // Outer highlight
    ctx.stroke();
    
    // Draw the 3D lamps
    const numDots = 24;
    for (let i = 0; i < numDots; i++) {
        const angle = (i * Math.PI * 2) / numDots;
        const dotX = centerX + Math.cos(angle) * radius;
        const dotY = centerY + Math.sin(angle) * radius;
        
        // 1. Lamp Base (Metallic/Cyan rim)
        ctx.beginPath();
        ctx.arc(dotX, dotY, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#7dd3fc';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#e0f2fe';
        ctx.stroke();
        
        // 2. Yellow Bulb with Neon Blue Glow
        ctx.beginPath();
        ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fef08a'; // Yellowish glass
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00ffff'; // Neon cyan glow (matches image)
        ctx.fill();
        
        // 3. White glass reflection highlight
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(dotX - 1.5, dotY - 1.5, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fill();
    }
}

if (imagesToLoad === 0) drawWheel();

// Enter and Space key support
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        if (!spinBtn.disabled && !modal.classList.contains('show')) {
            spinBtn.click();
        } else if (modal.classList.contains('show')) {
            closeModal.click();
        }
    }
    
    // Secret shortcut to reset stock: Shift + R
    if (e.shiftKey && (e.key === 'R' || e.key === 'r')) {
        currentStock = { ...defaultStock };
        spinCount = 0;
        localStorage.setItem('mobiWheelStock', JSON.stringify(currentStock));
        localStorage.setItem('mobiSpinCount', '0');
        alert("STOCK ET COMPTEUR RÉINITIALISÉS ! (35 tirages, T-Shirt à la 5ème tentative)");
    }

    // Space to toggle music
    if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault(); // Prevent scroll down or accidental button clicks
        if (bgMusic) {
            if (bgMusic.paused || !isMusicPlaying) {
                bgMusic.play().catch(err => console.log("Audio blocked", err));
                isMusicPlaying = true;
            } else {
                bgMusic.pause();
                isMusicPlaying = false;
            }
        }
    }
});

spinBtn.addEventListener('click', () => {
    if (isSpinning) return;
    
    startMusic();
    
    // Initialize audio context on first user interaction
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    isSpinning = true;
    spinBtn.disabled = true;

    // Tick sound effect logic
    let ticks = 0;
    let delay = 30; // Starts fast
    const maxTicks = 65;
    
    function simulateTicks() {
        if (ticks < maxTicks && isSpinning) {
            playTick();
            ticks++;
            delay *= 1.082; // Exponentially slow down
            setTimeout(simulateTicks, delay);
        }
    }
    simulateTicks();

    spinCount++;
    localStorage.setItem('mobiSpinCount', spinCount.toString());

    // Prepare stock array
    let availableItems = [];
    for (const [key, count] of Object.entries(currentStock)) {
        // Interdit d'avoir le maillot si ce n'est pas la 5ème fois !
        if (key === 'maillot' && spinCount !== 5) {
            continue;
        }
        for (let i = 0; i < count; i++) {
            availableItems.push(key);
        }
    }

    let selectedId;
    if (spinCount === 5 && currentStock['maillot'] > 0) {
        // Forcer le maillot f dora 5 exactement
        selectedId = 'maillot';
    } else {
        if (availableItems.length === 0) {
            alert("Le stock de la roue est vide ! Le jeu est terminé.");
            isSpinning = false;
            spinBtn.disabled = false;
            return;
        }
        // Pick a random item from the available stock
        const randomIndex = Math.floor(Math.random() * availableItems.length);
        selectedId = availableItems[randomIndex];
    }

    // Decrement the selected item in the stock and save
    currentStock[selectedId]--;
    localStorage.setItem('mobiWheelStock', JSON.stringify(currentStock));

    // Find which visual segment matches this ID
    let possibleSegments = [];
    for (let i = 0; i < segments.length; i++) {
        if (segments[i].id === selectedId) {
            possibleSegments.push(i);
        }
    }
    
    // Pick one of the visual segments if there are duplicates (like 'perdu' or 'relance')
    let randomSegment = possibleSegments[Math.floor(Math.random() * possibleSegments.length)];
    
    const degreesPerSegment = 360 / numSegments;
    const extraSpins = (Math.floor(Math.random() * 4) + 6) * 360; 
    const centerAngle = randomSegment * degreesPerSegment + (degreesPerSegment / 2);
    
    let targetAngle = 270 - centerAngle;
    if (targetAngle < 0) targetAngle += 360;
    
    let nextRotation = currentRotation + extraSpins;
    let currentMod = nextRotation % 360;
    let rotationDiff = targetAngle - currentMod;
    if (rotationDiff < 0) rotationDiff += 360;
    
    const randomOffset = (Math.random() - 0.5) * (degreesPerSegment - 15);
    
    const finalRotation = nextRotation + rotationDiff + randomOffset;

    canvas.style.transform = `rotate(${finalRotation}deg)`;
    currentRotation = finalRotation;

    // Show result after animation (5s)
    setTimeout(() => {
        isSpinning = false;
        spinBtn.disabled = false;
        showResult(segments[randomSegment]);
    }, 5000); 
});

const modal = document.getElementById('resultModal');
const modalTitle = document.getElementById('modalTitle');
const modalText = document.getElementById('modalText');
const modalImageContainer = document.getElementById('modalImageContainer');
const closeModal = document.getElementById('closeModal');

function showResult(segment) {
    if (bgMusic) bgMusic.volume = 0.2; // Lower bg music volume
    
    if (segment.type === 'win') {
        winSound.currentTime = 0;
        winSound.play().catch(e=>console.log("Audio play prevented by browser:", e));
        
        const duration = 4000;
        const end = Date.now() + duration;

        (function frame() {
            confetti({ particleCount: 8, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#f59e0b', '#ffffff', '#22c55e', '#ef4444'] });
            confetti({ particleCount: 8, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#f59e0b', '#ffffff', '#22c55e', '#ef4444'] });

            if (Date.now() < end) requestAnimationFrame(frame);
        }());
        
        modalTitle.textContent = '🎉 MABROUK ! 🎉';
        modalTitle.className = 'win';
    } else if (segment.type === 'relance') {
        // For Relance, play a neutral or small win sound. We'll use winSound but shorter.
        winSound.currentTime = 0;
        winSound.play().catch(e=>console.log("Audio play prevented by browser:", e));
        
        modalTitle.textContent = '🔄 2ème CHANCE 🔄';
        modalTitle.className = 'win';
    } else {
        loseSound.currentTime = 0;
        loseSound.play().catch(e=>console.log("Audio play prevented by browser:", e));
        
        modalTitle.textContent = 'Dommage !';
        modalTitle.className = 'lose';
    }
    
    modalText.textContent = segment.resultText;
    
    modalImageContainer.innerHTML = '';
    if (segment.imageSrc) {
        const img = document.createElement('img');
        img.src = segment.imageSrc;
        img.onerror = () => { img.style.display = 'none'; };
        modalImageContainer.appendChild(img);
    }
    
    modal.classList.add('show');
}

closeModal.addEventListener('click', () => {
    modal.classList.remove('show');
    if (bgMusic) bgMusic.volume = 0.6; // Restore bg music volume
});
