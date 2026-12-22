/*
_HY5_p5_hydra // cc teddavis.org 2024
pass p5 with type into hydra
docs: https://github.com/ffd8/hy5

made with hydra-synth.js + hy5.js + p5.js
edited by Suyash Chitrakar
*/

const DISPLAY_HYDRA_DENSITY = 0.8; // 1.0 for normal, 2.0 for retina, 4.0 for super-retina

const TOUCH_PRIMARY_QUERY = window.matchMedia('(hover: none) and (pointer: coarse)');

function isTouchPrimary() {
    return TOUCH_PRIMARY_QUERY.matches;
}

function syncLandingInputMode() {
    document.body.classList.toggle('touch-primary', isTouchPrimary());
}

syncLandingInputMode();

const DECOY_COUNT = 4;

const WORD_INTERVAL = 4000;
const MAX_WORDS = 5;
const WORD_LIFETIME = 8000;
const WORD_BLACK_MS = 4000;
const MOUSE_TRAIL_INTERVAL = 200;
const TARGET_FRAME_MS = 1000 / 30;
const REWIND_SPEED = -3;

let libs = ['https://unpkg.com/hydra-synth', 'includes/libs/hydra-synth.js', 'https://cdn.jsdelivr.net/gh/ffd8/hy5@main/hy5.js', 'includes/libs/hy5.js']

H.pixelDensity(DISPLAY_HYDRA_DENSITY) 

let random1, random2, random3;
let mouseBoo = false;
let lastMouseTrailAt = 0;
let mouseRewindActive = false;
window.mouseDraggedEnabled = false;
window.mouseMovedEnabled = false;

let maxCircle, minCircle;
let mouseCircleSize;

let randShade, randShade1, randShade2;
let value = 100;

let n1;
let artFrame = 0;
let artPlaybackSpeed = 1;
let sceneColorA = 50;
let sceneColorB = 0;
let scenePulse = 0;
let chromaticLayer = null;
let pointerCircle = null;

s0.initP5() // send p5 to hydra
P5.toggle(0) // hide p5

src(s0)
.add(src(o0).scale(0.07), 0.2) // controls the "glow", how intense reapet happens
.modulateScale(noize(isTouchPrimary() ? 2 : 1), isTouchPrimary() ? 0.3 : 0.5, 1)
.out()

function applyHydraDisplayResolution() {
    H.pixelDensity(DISPLAY_HYDRA_DENSITY);
    if (typeof H.setResolution === 'function') {
        H.setResolution(windowWidth, windowHeight);
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    applyHydraDisplayResolution();
    // Re-bind the source so its texture is reallocated at the new canvas size
    s0.initP5();
    P5.toggle(0);
    initSquares();
    pointerCircle = null;
    decoys = null;
}

function randomizeScene() {
    random1 = random(width / 3);
    random2 = random(width / 3);
    random3 = random(width / 3);

    maxCircle = windowHeight / 3;
    minCircle = windowHeight / 15;
    mouseCircleSize = height / 5;

    randShade = random(10,100);
    randShade1 = random(50,100);
    randShade2 = random(30,100);
    sceneColorA = random(50, 100);
    sceneColorB = random(randShade1);
    scenePulse = random(randShade);

    window.movingObjs = null;
    decoys = null;
    pointerCircle = null;
    resetArtPlayback();
    clear();
    background(255);
}

function resetArtPlayback() {
    artFrame = 0;
    artPlaybackSpeed = 1;
    mouseRewindActive = false;
}

function updateArtPlayback() {
    const frameStep = constrain(deltaTime / TARGET_FRAME_MS, 0, 2.5);
    const targetSpeed = mouseRewindActive ? REWIND_SPEED : 1;
    artPlaybackSpeed = lerp(artPlaybackSpeed, targetSpeed, constrain(frameStep * 0.12, 0, 0.3));
    artFrame = Math.max(0, artFrame + frameStep * artPlaybackSpeed);
}

function drawRewindFade() {
    if (artPlaybackSpeed >= 0) return;
    push();
    blendMode(BLEND);
    noStroke();
    fill(255, constrain(-artPlaybackSpeed * 9, 0, 22));
    rect(width / 2, height / 2, width, height);
    pop();
}

window.refreshCircleSketch = randomizeScene;

function keyPressed() {
    if (event && (event.ctrlKey || event.metaKey || event.altKey)) return;
    if (key !== 'r' && key !== 'R') return;
    // Only reset while the hero page is in view
    if (window.scrollY > windowHeight / 2) return;
    randomizeScene();
}

function setup() {
    const heroCanvas = createCanvas(windowWidth, windowHeight);
    heroCanvas.parent('page1');
    background(255);
    frameRate(30);

    applyHydraDisplayResolution();

    strokeCap(SQUARE);
    rectMode(CENTER);
    textAlign(CENTER, CENTER);

    randomizeScene();
    initSquares();
    chromaticLayer = window.createChromaticAberration({
        maxPixelDensity: DISPLAY_HYDRA_DENSITY,
        onShortcut() {
            if (isTouchPrimary()) return;
            const button = document.getElementById('drag-toggle-btn');
            if (button) button.click();
        }
    });
    // blendMode(HARD_LIGHT);
}


function draw() {
    noStroke();
    updateArtPlayback();
    // drawRewindFade();

    // ==================== Mouse Circles ==========================
    // blendMode(DIFFERENCE);
    let r = (sin(artFrame * 0.01) * 1.5 + 0.5) * randShade;
    let g = (sin(artFrame * 0.03) * 0.5 + 0.5) * sceneColorA + sceneColorB;
    let b = (sin(artFrame * 0.01) * 0.5 + 0.5) * 100 + randShade;
    
    
    // Scale the circle from phone/1080p sizes up toward 4K proportions.
    // 1920px is the reference width; keep a small minimum on narrow screens.
    const referenceWidth = 1920;
    mouseCircleSize = constrain(
        (height / 4) * (width / referenceWidth),
        height / 20,
        height / 3
    );
    
    if (!pointerCircle) {
        pointerCircle = new FloatingPointerCircle();
    }

    pointerCircle.update(
        mouseX,
        mouseY,
        constrain(deltaTime / TARGET_FRAME_MS, 0.2, 2.5)
    );

    fill(g, r, b, 30);
    circle(pointerCircle.x, pointerCircle.y, mouseCircleSize);
    // square(mouseX + mouseWaveX, mouseY + mouseWaveY, mouseCircleSize);
    // rect(mouseX + mouseWaveX, mouseY + mouseWaveY, mouseCircleSize);
    drawDecoyCircles(g, r, b);


    // ======================= Middle CICRLE =========================
    blendMode(HARD_LIGHT);
    let b2 = (sin(artFrame * 0.05) * 0.5 + 40) * scenePulse;
    let rSize = sin(artFrame * 0.009) * maxCircle + minCircle;
    // print   (rSize);
    fill(180-b2, (b2*20)%100, (b2*200)%180, 10);
    noStroke();
    circle(width/2 +rSize, height/2, random3 + rSize);

    // Moving texts
    let tx, ty;
    let fontSize = isTouchPrimary() ? height/6 : height/5;
    tx = constrain(noise(100 + artFrame * 0.06) * width, 0, width);
    if (!window.movingObjs) {
        window.movingObjs = [
            new movingObject(random(1000), random(1000), fontSize/2, 'Hi, I\'m Suyash'),
            new movingObject(random(1000), random(1000), fontSize/2, 'who am i?'),
            new movingObject(random(1000), random(1000), fontSize/2, 'what am i??'),
            new movingObject(random(1000), random(1000), fontSize/2, 'designer'),
            new movingObject(random(1000), random(1000), fontSize/2, 'photographer'),
            new movingObject(random(1000), random(1000), fontSize/2, 'technologist'),
            new movingObject(random(1000), random(1000), fontSize/2, 'seeking security'),
            new movingObject(random(1000), random(1000), fontSize/2, 'lost'),
            new movingObject(random(1000), random(1000), fontSize/2, 'in the surreal'),
            new movingObject(random(1000), random(1000), fontSize/4, 'overstimulated'),
            // new movingObject(random(1000), random(1000), fontSize/4, 'caffeinated'),
            new movingObject(random(1000), random(1000), fontSize/4, 'photographer?'),
            new movingObject(random(1000), random(1000), fontSize/4, 'anxious'),
            new movingObject(random(1000), random(1000), fontSize/2, 'creative\ncoder'),
            new movingObject(random(1000), random(1000), fontSize/2, 'artist?'),
            new movingObject(random(1000), random(1000), fontSize/2, 'hopeful?'),
            new movingObject(random(1000), random(1000), fontSize/3, 'immigrant'),
            new movingObject(random(1000), random(1000), fontSize/3, '#openToWork'),
            new movingObject(random(1000), random(1000), fontSize/3, 'nihilist who \nfeels too much'),
            new movingObject(random(1000), random(1000), fontSize/1.5, 'it doesnt matter \n too much.'),
            new movingObject(random(1000), random(1000), fontSize/2, 'why must I choose?'),
            new movingObject(random(1000), random(1000), fontSize/2, 'far away'),
            new movingObject(random(1000), random(1000), fontSize/2, 'resilient'),
            new movingObject(random(1000), random(1000), fontSize/2, 'multihyphenated'),
            new movingObject(random(1000), random(1000), fontSize/2, 'multifaceted'),
            new movingObject(random(1000), random(1000), fontSize/2, 'unemployeddddddd'),
            new movingObject(random(1000), random(1000), fontSize/2, 'driven by curiosity'),
        ];
    }

    updateWordSchedule(window.movingObjs);

    for (let obj of window.movingObjs) {
        if (obj.state === 'hidden') continue;
        obj.update();
        obj.display();
    }
    drawSquares(artFrame);
    if (chromaticLayer) {
        chromaticLayer.render({
            width,
            height,
            distortion: -20 + abs(sin(artFrame * 0.003)) * 100,
            mouseX: constrain(mouseX / Math.max(width, 1), 0, 1),
            mouseY: constrain(mouseY / Math.max(height, 1), 0, 1)
        });
    }
}

class FloatingPointerCircle {
    constructor() {
        this.x = width / 2;
        this.y = height / 2;
        this.vx = 0;
        this.vy = 0;
        this.seed = random(1000);
    }

    update(targetX, targetY, frameScale) {
        const driftRadiusX = min(width * 0.22, 280);
        const driftRadiusY = min(height * 0.22, 220);
        const driftX = (noise(this.seed, artFrame * 0.0035) - 0.5) * 2 * driftRadiusX;
        const driftY = (noise(this.seed + 100, artFrame * 0.0035) - 0.5) * 2 * driftRadiusY;
        const desiredX = targetX + driftX;
        const desiredY = targetY + driftY;
        const wanderAngle = noise(this.seed + 200, artFrame * 0.006) * TWO_PI * 2;

        this.vx += cos(wanderAngle) * 0.08 * frameScale;
        this.vy += sin(wanderAngle) * 0.08 * frameScale;
        this.vx += (desiredX - this.x) * 0.012 * frameScale;
        this.vy += (desiredY - this.y) * 0.012 * frameScale;

        const damping = pow(0.94, frameScale);
        this.vx *= damping;
        this.vy *= damping;
        this.x += this.vx * frameScale;
        this.y += this.vy * frameScale;

        const edgePadding = mouseCircleSize * 0.35;
        if (this.x < edgePadding || this.x > width - edgePadding) {
            this.vx *= -0.7;
            this.x = constrain(this.x, edgePadding, width - edgePadding);
        }
        if (this.y < edgePadding || this.y > height - edgePadding) {
            this.vy *= -0.7;
            this.y = constrain(this.y, edgePadding, height - edgePadding);
        }
    }
}

class DecoyCircle {
    constructor() {
        this.baseX = random();
        this.baseY = random();
        this.mode = floor(random(5));
        this.seed = random(1000);
        this.orbitScale = random(0.08, 0.5);
        this.dir = random() < 0.5 ? -1 : 1;
        this.size = random(0.3, 1.4);
        this.chaos = random(0.2, 0.7);
        this.x = this.baseX * width;
        this.y = this.baseY * height;
        this.vx = random(-0.25, 0.25);
        this.vy = random(-0.25, 0.25);
    }

    targetAt(t) {
        const baseX = this.baseX * width;
        const baseY = this.baseY * height;
        const orbit = min(width, height) * this.orbitScale;
        const wobbleX = (noise(this.seed + 100, t * 0.07) - 0.5) * 36 * this.chaos;
        const wobbleY = (noise(this.seed + 200, t * 0.07) - 0.5) * 36 * this.chaos;
        let x;
        let y;

        switch (this.mode) {
            case 0:
                x = width - mouseX;
                y = height - mouseY;
                break;
            case 1:
                x = mouseX + cos(t * 0.03 * this.dir + this.seed) * orbit;
                y = mouseY + sin(t * 0.03 * this.dir + this.seed) * orbit;
                break;
            case 2:
                x = noise(this.seed, t * 0.004) * width * 0.7 + mouseX * 0.3;
                y = noise(this.seed + 50, t * 0.004) * height * 0.7 + mouseY * 0.3;
                break;
            case 3:
                x = mouseY / height * width;
                y = mouseX / width * height;
                break;
            default: {
                const driftX = baseX + (noise(this.seed, t * 0.02) - 0.5) * orbit;
                const driftY = baseY + (noise(this.seed + 9, t * 0.02) - 0.5) * orbit;
                const dx = driftX - mouseX;
                const dy = driftY - mouseY;
                const distance = max(1, dist(driftX, driftY, mouseX, mouseY));
                const flee = min(120, 12000 / distance);
                x = driftX + dx / distance * flee;
                y = driftY + dy / distance * flee;
            }
        }

        return {
            x: constrain(x + wobbleX, 0, width),
            y: constrain(y + wobbleY, 0, height)
        };
    }

    update(t, frameScale) {
        const target = this.targetAt(t);
        const wanderAngle = noise(
            this.seed + 400,
            t * 0.006
        ) * TWO_PI * 2;

        this.vx += cos(wanderAngle) * 0.055 * frameScale;
        this.vy += sin(wanderAngle) * 0.055 * frameScale;
        this.vx += (target.x - this.x) * 0.018 * frameScale;
        this.vy += (target.y - this.y) * 0.018 * frameScale;

        const damping = pow(0.91, frameScale);
        this.vx *= damping;
        this.vy *= damping;
        this.x += this.vx * frameScale;
        this.y += this.vy * frameScale;

        const edgePadding = mouseCircleSize * this.size * 0.25;
        if (this.x < edgePadding || this.x > width - edgePadding) {
            this.vx *= -0.72;
            this.x = constrain(this.x, edgePadding, width - edgePadding);
        }
        if (this.y < edgePadding || this.y > height - edgePadding) {
            this.vy *= -0.72;
            this.y = constrain(this.y, edgePadding, height - edgePadding);
        }
    }

    display(index, g, r, b, t) {
        const frameScale = constrain(deltaTime / TARGET_FRAME_MS, 0.2, 2.5);
        this.update(t, frameScale);
        const colorShift = noise(this.seed + 300, t * 0.02) * 30;
        fill(
            (index % 2 ? g : b) + colorShift,
            index % 3 ? r : g,
            index % 2 ? b : r,
            30
        );
        circle(
            this.x,
            this.y,
            mouseCircleSize * this.size * (0.6 + noise(this.seed, t * 0.02))
        );
    }
}

// Decoy circles keep lightweight physics state and react to the mouse.
let decoys = null;

function makeDecoys() {
    decoys = [];
    for (let i = 0; i < DECOY_COUNT; i++) {
        decoys.push(new DecoyCircle());
    }
}

function drawDecoyCircles(g, r, b) {
    if (!decoys) makeDecoys();
    const t = artFrame;
    for (let i = 0; i < decoys.length; i++) {
        decoys[i].display(i, g, r, b, t);
    }
}

let nextAppear = 0;

function updateWordSchedule(objs) {
    const now = millis();
    if (!objs[0].initialized) {
        objs.forEach(o => { o.state = 'hidden'; o.initialized = true; });
        objs[0].state = 'visible';
        objs[0].shownAt = now;
        nextAppear = now + WORD_INTERVAL;
    }

    // finish words that have been black long enough
    for (let o of objs) {
        if (o.state === 'fading' && now - o.fadeStart >= WORD_BLACK_MS) o.state = 'hidden';
    }

    // censor words whose lifetime is up
    for (let o of objs) {
        if (o.state === 'visible' && now - o.shownAt >= WORD_LIFETIME) {
            o.state = 'fading';
            o.fadeStart = now;
        }
    }

    if (now >= nextAppear) {
        const visibleCount = objs.filter(o => o.state === 'visible').length;
        const pool = objs.filter(o => o.state === 'hidden');
        if (visibleCount < MAX_WORDS && pool.length) {
            const o = random(pool);
            o.state = 'visible';
            o.shownAt = now;
        }
        nextAppear = now + WORD_INTERVAL;
    }
}


// Block text selection while dragging inside the hero (canvas or anything over it)
(function () {
    let dragging = false;
    document.addEventListener('mousedown', (e) => {
        const hero = document.getElementById('page1');
        const startedInHero = hero && hero.contains(e.target);
        const startedOnDragToggle = e.target instanceof Element && e.target.closest('#drag-toggle-btn');
        const startedOnInteractiveControl = e.target instanceof Element &&
            e.target.closest('button, a, input, select, textarea');
        if (startedInHero || startedOnDragToggle) {
            dragging = true;
            document.body.style.userSelect = 'none';
            document.body.style.webkitUserSelect = 'none';
        }
        if (
            startedInHero &&
            !startedOnInteractiveControl &&
            !isTouchPrimary() &&
            e.button === 0
        ) {
            mouseRewindActive = true;
        }
    });
    document.addEventListener('mouseup', () => {
        dragging = false;
        mouseRewindActive = false;
        document.body.style.userSelect = '';
        document.body.style.webkitUserSelect = '';
    });
    document.addEventListener('mousemove', (e) => {
        if (!dragging || mouseRewindActive || !window.mouseDraggedEnabled || isTouchPrimary()) return;
        const hero = document.getElementById('page1');
        if (hero && hero.contains(e.target)) drawMouseTrail();
    });
    document.addEventListener('selectstart', (e) => {
        if (dragging) e.preventDefault();
    });
    document.addEventListener('dragstart', (e) => {
        if (dragging) e.preventDefault();
    });
})();


function drawMouseTrail() {
    const now = millis();
    if (lastMouseTrailAt && now - lastMouseTrailAt < MOUSE_TRAIL_INTERVAL) return;
    lastMouseTrailAt = now;
    // strokeCap(ROUND);

    // blendMode(SCREEN);
    // stroke(random(0,255), random(90,210));
    // stroke(random(30, 255));
    
    // stroke(255, 190);
    stroke(255, 190);
    // strokeWeight(1);
    noFill();


    if(width>720){
        strokeWeight(random(1,30));
    } else {
        strokeWeight(random(1,30));
    }


    // rotate(random(-0.06,0.06));
    // RectMode(CENTER);
    rect(mouseX, mouseY, random(width-100 ), random(height-100));
    
    // strokeWeight(random(1, 10));
    line(random(width), random(height), mouseX, mouseY);

}

function mouseMoved() {
    if (isTouchPrimary() || !window.mouseMovedEnabled) return;
    drawMouseTrail();
}

function mouseReleased() {
    mouseRewindActive = false;
}

function mouseDragged() {
    if (isTouchPrimary() || mouseRewindActive || !window.mouseDraggedEnabled) return;
    drawMouseTrail();
}

window.addEventListener('blur', () => {
    mouseRewindActive = false;
});

class movingObject{
    constructor(xNoiseSeed, yNoiseSeed, size, label) {
        this.xNoiseSeed = xNoiseSeed;
        this.yNoiseSeed = yNoiseSeed;
        this.size = size;
        this.label = label;
        this.x = random(width + 100, width - 100);
        this.y = random(height + 100, height - 100);
        
        this.yval = 0.007;
        this.xval = 0.007;
    }

    update() {
        // Use the same logic as the text movement
        this.x = constrain(noise(this.xNoiseSeed + artFrame * this.xval) * width, 0, width);
        this.y = constrain(noise(this.yNoiseSeed + artFrame * this.yval) * height, 0, height);
    }

    display() {
        textSize(this.size);
        // Draw text
        rectMode(CENTER);
        fill(255);
        stroke(0);
        strokeWeight(4);
        textAlign(CENTER, CENTER);
        if (this.state === 'fading') {
            // censor bar fades in over the word's bounding box while the text fades out
            const k = constrain((millis() - this.fadeStart) / (WORD_BLACK_MS / 2), 0, 1);
            const lines = this.label.split('\n');
            const w = Math.max(...lines.map(l => textWidth(l))) + 24;
            const h = lines.length * textSize() * 1.2 + 12;
            fill(255, 255 * (1 - k));
            stroke(0, 120 * (1 - k));
            text(this.label, this.x, this.y);
            fill(200, 255 * k);
            noStroke();
            rect(this.x, this.y, w, h);
            return;
        }
        text(this.label, this.x, this.y);
    }
}

(function initLandingPageControls() {
    const page1 = document.getElementById('page1');
    const page2 = document.getElementById('page2');
    const up = document.getElementById('arrow-up');
    const worksBtn = document.getElementById('selected-works-btn');
    const refreshBtn = document.getElementById('refresh-btn');
    const dragToggleBtn = document.getElementById('drag-toggle-btn');
    const fixedLeft = document.getElementById('fixed-left');
    const footer = document.getElementById('site-footer');
    const pages = [page1, page2];
    let touchStartY = null;
    let manualPage2UnlockUntil = 0;
    let scrollUpdateFrame = 0;

    if (!page1 || !page2 || !up || !worksBtn || !refreshBtn || !dragToggleBtn) {
        return;
    }

    function isManualPage2UnlockActive() {
        return Date.now() < manualPage2UnlockUntil;
    }

    function currentPageIndex() {
        const midY = window.scrollY + window.innerHeight / 2;
        return midY >= page2.offsetTop ? 1 : 0;
    }

    function goTo(index) {
        const target = pages[Math.max(0, Math.min(index, pages.length - 1))];
        if (target) {
            window.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
        }
    }

    function updateArrows() {
        const index = currentPageIndex();
        document.body.classList.toggle('page1-active', index === 0);
        document.body.classList.toggle('page2-active', index >= 1);
        up.style.display = index <= 0 ? 'none' : 'flex';
        worksBtn.style.display = index >= 1 ? 'none' : 'flex';
    }

    function blockDownwardGestureIfNeeded(event) {
        if (!isTouchPrimary() || currentPageIndex() !== 0 || isManualPage2UnlockActive()) {
            return false;
        }

        event.preventDefault();
        window.scrollTo({ top: page1.offsetTop, behavior: 'auto' });
        return true;
    }

    function updateFixedLeftVisibility() {
        if (!fixedLeft || !footer) return;

        document.body.classList.toggle(
            'footer-visible',
            window.innerHeight + window.scrollY >= footer.offsetTop
        );
    }

    function updateLandingState() {
        scrollUpdateFrame = 0;
        updateArrows();
        updateFixedLeftVisibility();
    }

    function scheduleLandingStateUpdate() {
        if (scrollUpdateFrame) {
            return;
        }
        scrollUpdateFrame = window.requestAnimationFrame(updateLandingState);
    }

    refreshBtn.addEventListener('click', () => {
        if (typeof window.refreshCircleSketch === 'function') {
            window.refreshCircleSketch();
        }
    });

    dragToggleBtn.addEventListener('click', () => {
        window.mouseMovedEnabled = !window.mouseMovedEnabled;
        window.mouseDraggedEnabled = window.mouseMovedEnabled;
        dragToggleBtn.setAttribute('aria-pressed', String(window.mouseMovedEnabled));
    });

    up.addEventListener('click', () => goTo(0));
    worksBtn.addEventListener('click', () => {
        manualPage2UnlockUntil = Date.now() + 1600;
        goTo(1);
    });

    window.addEventListener('wheel', (event) => {
        if (event.deltaY > 0) {
            blockDownwardGestureIfNeeded(event);
        }
    }, { passive: false });

    window.addEventListener('touchstart', (event) => {
        touchStartY = event.touches.length ? event.touches[0].clientY : null;
    }, { passive: true });

    window.addEventListener('touchmove', (event) => {
        if (!event.touches.length || touchStartY === null) return;

        const deltaY = event.touches[0].clientY - touchStartY;
        if (deltaY < 0) {
            blockDownwardGestureIfNeeded(event);
        }
    }, { passive: false });

    window.addEventListener('touchend', () => {
        touchStartY = null;
    }, { passive: true });

    window.addEventListener('scroll', scheduleLandingStateUpdate, { passive: true });
    window.addEventListener('resize', scheduleLandingStateUpdate);

    function handleInputModeChange() {
        syncLandingInputMode();
    }

    if (typeof TOUCH_PRIMARY_QUERY.addEventListener === 'function') {
        TOUCH_PRIMARY_QUERY.addEventListener('change', handleInputModeChange);
    } else {
        TOUCH_PRIMARY_QUERY.addListener(handleInputModeChange);
    }

    updateLandingState();
})();