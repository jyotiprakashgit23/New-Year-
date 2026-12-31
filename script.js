
const opening = document.getElementById("opening");
const film = document.getElementById("film");
const letter = document.getElementById("letter");

const enterBtn = document.getElementById("enterBtn");
const nextBtn = document.getElementById("nextBtn");
const backBtn = document.getElementById("backBtn");

const temple = document.getElementById("temple");
const music = document.getElementById("music");

const introCopy = document.getElementById("introCopy");
const yearReveal = document.getElementById("yearReveal");
const finalWish = document.getElementById("finalWish");
const bellIndicator = document.getElementById("bellIndicator");

const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

let experienceStarted = false;
let audioContext = null;
let fireworks = [];
let particles = [];
let lastFirework = 0;

function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    particles = [];

    for (let i = 0; i < 110; i++) {
        particles.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size: Math.random() * 2 + 0.4,
            speed: Math.random() * 0.7 + 0.15,
            alpha: Math.random() * 0.65 + 0.2
        });
    }
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// SYNTHESIZED TEMPLE BELL
// This creates a soft bell-like sound without another audio file.

function ringTempleBell() {
    if (!audioContext) return;

    const now = audioContext.currentTime;

    const frequencies = [523.25, 659.25, 783.99, 1046.5];

    frequencies.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(
            0.12 / (index + 1),
            now + 0.025
        );
        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + 3.8
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(now);
        oscillator.stop(now + 4);
    });
}

// START CINEMATIC EXPERIENCE

enterBtn.addEventListener("click", async () => {
    if (experienceStarted) return;
    experienceStarted = true;

    enterBtn.disabled = true;

    // Browser audio permission begins from this click.
    try {
        audioContext = new (
            window.AudioContext || window.webkitAudioContext
        )();

        await audioContext.resume();
        ringTempleBell();
    } catch (error) {
        console.log("Bell sound unavailable:", error);
    }

    music.volume = 0.38;

    music.play().catch(error => {
        console.log("Music playback unavailable:", error);
    });

    opening.classList.remove("active");
    film.classList.add("active");

    temple.classList.add("zoom");
    bellIndicator.classList.add("visible");

    // FIRST SCENE
    setTimeout(() => {
        introCopy.classList.add("visible");
    }, 1200);

    // GRAND YEAR REVEAL
    setTimeout(() => {
        yearReveal.classList.add("visible");

        if (audioContext) {
            ringTempleBell();
        }

        launchGrandFireworks();
    }, 6500);

    // FINAL BLESSING
    setTimeout(() => {
        introCopy.classList.remove("visible");
        finalWish.classList.add("visible");
    }, 10500);
});

// FIREWORKS

function createFirework(x, y) {
    const colors = [
        "#ffd782",
        "#fff0bb",
        "#e9a64d",
        "#ff9c43"
    ];

    for (let i = 0; i < 75; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4.2 + 0.8;

        fireworks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            size: Math.random() * 2.5 + 0.8,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

function launchGrandFireworks() {
    createFirework(
        window.innerWidth * 0.28,
        window.innerHeight * 0.28
    );

    setTimeout(() => {
        createFirework(
            window.innerWidth * 0.72,
            window.innerHeight * 0.24
        );
    }, 500);

    setTimeout(() => {
        createFirework(
            window.innerWidth * 0.5,
            window.innerHeight * 0.18
        );
    }, 1100);
}

// ANIMATION LOOP

function animate(time) {
    requestAnimationFrame(animate);

    const width = window.innerWidth;
    const height = window.innerHeight;

    ctx.clearRect(0, 0, width, height);

    // FLOATING GOLDEN DUST

    particles.forEach(p => {
        p.y -= p.speed;
        p.x += Math.sin(time * 0.0008 + p.y) * 0.25;

        if (p.y < -5) {
            p.y = height + 5;
            p.x = Math.random() * width;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

        ctx.fillStyle = `rgba(255,210,125,${p.alpha})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#e6a94f";
        ctx.fill();
    });

    // AUTOMATIC FIREWORKS DURING CELEBRATION

    if (
        experienceStarted &&
        film.classList.contains("active") &&
        finalWish.classList.contains("visible") &&
        time - lastFirework > 3500
    ) {
        createFirework(
            Math.random() * width,
            Math.random() * height * 0.4
        );

        lastFirework = time;
    }

    // FIREWORK PARTICLES

    for (let i = fireworks.length - 1; i >= 0; i--) {
        const f = fireworks[i];

        f.x += f.vx;
        f.y += f.vy;

        f.vy += 0.025;
        f.vx *= 0.99;
        f.life -= 0.012;

        ctx.globalAlpha = Math.max(0, f.life);

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);

        ctx.fillStyle = f.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = f.color;
        ctx.fill();

        if (f.life <= 0) {
            fireworks.splice(i, 1);
        }
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}

requestAnimationFrame(animate);

// NEXT: OPEN BLESSING LETTER

nextBtn.addEventListener("click", () => {
    film.classList.remove("active");
    letter.classList.add("active");
});

// BACK: RETURN TO FILM

backBtn.addEventListener("click", () => {
    letter.classList.remove("active");
    film.classList.add("active");
});
