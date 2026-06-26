/* ==========================================================================
   ANANDHU H KURUP - INTERACTIVE ANIMATION ENGINE (main.js)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Smooth Scrolling via Lenis
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
        infinite: false,
    });

    // Sync Lenis scroll with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // Register ScrollTrigger Plugin
    gsap.registerPlugin(ScrollTrigger);

    // 2. Fullscreen Overlay Navigation Logic
    const menuBtn = document.getElementById("menuBtn");
    const fsMenu = document.getElementById("fsMenu");
    const menuClose = document.getElementById("menuClose");
    const menuLinks = document.querySelectorAll(".menu-link");

    function openMenu() {
        fsMenu.classList.add("active");
        document.body.classList.add("menu-open");
        
        // Animate links slide in
        gsap.fromTo(".menu-link", 
            { y: 50, opacity: 0 }, 
            { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power3.out", overwrite: "auto" }
        );
    }

    function closeMenu() {
        fsMenu.classList.remove("active");
        document.body.classList.remove("menu-open");
    }

    menuBtn.addEventListener("click", () => {
        if (fsMenu.classList.contains("active")) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    menuClose.addEventListener("click", closeMenu);
    
    // Close menu when links are clicked and smoothly scroll to target
    menuLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            closeMenu();
            const targetId = link.getAttribute("href");
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                lenis.scrollTo(targetEl, { offset: 0, duration: 1.5 });
            }
        });
    });

    // 3. Hero Section Entrance Animations
    // Squiggle drawings
    const heroSquiggle = document.getElementById("heroSquigglePath");
    if (heroSquiggle) {
        const squiggleLength = heroSquiggle.getTotalLength();
        gsap.set(heroSquiggle, {
            strokeDasharray: squiggleLength,
            strokeDashoffset: squiggleLength
        });

        gsap.to(heroSquiggle, {
            strokeDashoffset: 0,
            duration: 1.8,
            ease: "power3.out",
            delay: 0.3
        });
    }

    // Name reveal
    gsap.fromTo(".hero-name", 
        { y: 80, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 1.5, ease: "power4.out", delay: 0.2 }
    );

    // Taglines rise
    gsap.fromTo(".hero-footer-row > div",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, stagger: 0.15, ease: "power3.out", delay: 0.8 }
    );

    // 4. About Section Floating Badges (Parallax Scroll Offset)
    if (document.querySelector(".about-section")) {
        gsap.to("#pill1", {
            yPercent: -60,
            ease: "none",
            scrollTrigger: {
                trigger: ".about-section",
                start: "top bottom",
                end: "bottom top",
                scrub: 1.2
            }
        });
        
        gsap.to("#pill2", {
            yPercent: 40,
            ease: "none",
            scrollTrigger: {
                trigger: ".about-section",
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8
            }
        });
        
        gsap.to("#pill3", {
            yPercent: -80,
            ease: "none",
            scrollTrigger: {
                trigger: ".about-section",
                start: "top bottom",
                end: "bottom top",
                scrub: 1.6
            }
        });

        // About section content fade/slide entrance
        gsap.fromTo(".bio-text",
            { opacity: 0, y: 40 },
            { 
                opacity: 1, 
                y: 0, 
                duration: 1.2, 
                ease: "power3.out",
                scrollTrigger: {
                    trigger: ".bio-intro-box",
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                }
            }
        );
        
        // Profile photo slide up
        gsap.fromTo(".profile-photo-wrapper",
            { opacity: 0, y: 100 },
            {
                opacity: 1,
                y: 0,
                duration: 1.5,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: ".profile-photo-wrapper",
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    }

    // 5. Section 3: Evolution (Scroll-Locked SVG Morph & Mascot Path Slider)
    const evolutionSec = document.querySelector(".evolution-section");
    const activePath = document.getElementById("activeWavePath");

    if (evolutionSec && activePath) {
        const pathStart = document.getElementById("pathStart").getAttribute("d");
        const pathEnd = document.getElementById("pathEnd").getAttribute("d");
        const totalLength = activePath.getTotalLength();

        // Pin the evolution container
        ScrollTrigger.create({
            trigger: evolutionSec,
            start: "top top",
            end: "+=150%",
            pin: ".evolution-pinned-container",
            scrub: true,
            invalidateOnRefresh: true
        });

        // Setup path drawing stroke-dash offset
        gsap.set(activePath, {
            strokeDasharray: totalLength,
            strokeDashoffset: totalLength
        });

        // Draw active wave line as scroll progress advances
        gsap.to(activePath, {
            strokeDashoffset: 0,
            scrollTrigger: {
                trigger: evolutionSec,
                start: "top top",
                end: "+=100%",
                scrub: 0.5
            }
        });

        // Morph the wave path's coordinates from flat line to curved line
        gsap.to(activePath, {
            attr: { d: pathEnd },
            ease: "none",
            scrollTrigger: {
                trigger: evolutionSec,
                start: "top top",
                end: "+=150%",
                scrub: 1
            }
        });

        // Track Mascot positions along the path
        ScrollTrigger.create({
            trigger: evolutionSec,
            start: "top top",
            end: "+=150%",
            scrub: true,
            onUpdate: (self) => {
                const progress = self.progress; // 0 to 1
                
                // Get updated path length
                const currentLength = activePath.getTotalLength();

                // Robot: Starts early, covers 80% of length, speeds forward
                const pRobot = Math.min(0.95, progress * 1.1);
                const ptRobot = activePath.getPointAtLength(pRobot * currentLength);
                gsap.set("#mascotRobot", {
                    x: ptRobot.x,
                    y: ptRobot.y
                });

                // Brain: Starts slightly later, moves slower in the middle bounds
                const pBrain = Math.max(0.05, Math.min(0.85, (progress - 0.1) * 1.2));
                const ptBrain = activePath.getPointAtLength(pBrain * currentLength);
                gsap.set("#mascotBrain", {
                    x: ptBrain.x,
                    y: ptBrain.y
                });

                // Sparkle: Staggered, moves quickly at the end
                const pSparkle = Math.max(0.1, Math.min(0.9, progress * 0.9 + 0.05));
                const ptSparkle = activePath.getPointAtLength(pSparkle * currentLength);
                gsap.set("#mascotSparkle", {
                    x: ptSparkle.x,
                    y: ptSparkle.y
                });
            }
        });
    }

    // 6. Section 4: Focus Areas (Text stack swap + phone code swap)
    const focusLines = document.querySelectorAll(".focus-line");
    const phoneMockup = document.querySelector(".focus-right-mockup");
    const codeContainer = document.getElementById("codeText");

    const codeTemplates = {
        1: `import numpy as np
from sklearn.model_selection import train_test_split
from xgboost import XGBClassifier

# Initializing ML Pipeline
X_train, X_test, y_train, y_test = train_test_split(X, y)
model = XGBClassifier(n_estimators=100)
model.fit(X_train, y_train)

# Evaluate predictions
acc = model.score(X_test, y_test)
print(f"Accuracy: {acc:.2f}")`,

        2: `import tensorflow as tf
from tensorflow import keras

# Loading Custom YOLOv8 Model
model = keras.models.load_model('cv_detector.h5')

def run_prediction(image):
    predictions = model.predict(image)
    return predictions`,

        3: `from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class PredictRequest(BaseModel):
    features: list[float]

@app.post("/predict")
async def predict_endpoint(req: PredictRequest):
    res = model.run(req.features)
    return {"prediction": res}`
    };

    if (focusLines.length > 0) {
        // Mockup phone entrance slide-up/fade
        if (phoneMockup) {
            gsap.fromTo(phoneMockup, 
                { opacity: 0, y: 80, rotate: 3 },
                { 
                    opacity: 1, 
                    y: 0, 
                    rotate: 0,
                    duration: 1.5, 
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: ".focus-section",
                        start: "top 70%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        }

        // Highlight line trigger zones
        focusLines.forEach(line => {
            const index = line.getAttribute("data-index");

            ScrollTrigger.create({
                trigger: line,
                start: "top 60%",
                end: "bottom 40%",
                onEnter: () => activateLine(index),
                onEnterBack: () => activateLine(index)
            });

            // Interactive clicking
            line.addEventListener("click", () => {
                activateLine(index);
                // Also smooth scroll close to center
                lenis.scrollTo(line, { offset: -window.innerHeight/2 + 50, duration: 1.2 });
            });
        });

        function activateLine(index) {
            focusLines.forEach(line => {
                if (line.getAttribute("data-index") == index) {
                    line.classList.add("active");
                } else {
                    line.classList.remove("active");
                }
            });

            // Transition text in mockup screen with typewriter fade effect if container exists
            if (codeContainer) {
                gsap.to(codeContainer, {
                    opacity: 0.1,
                    duration: 0.2,
                    onComplete: () => {
                        codeContainer.textContent = codeTemplates[index];
                        gsap.to(codeContainer, { opacity: 1, duration: 0.3 });
                    }
                });
            }
        }
    }

    // 7. Section 5: Projects Fade Entrance
    const projectCards = document.querySelectorAll(".project-card");
    if (projectCards.length > 0) {
        gsap.fromTo(projectCards,
            { opacity: 0, y: 50 },
            {
                opacity: 1,
                y: 0,
                duration: 1.2,
                stagger: 0.12,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: ".projects-grid",
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    }

    // 8. Section 6: Footer Watermark & Caricature Parallax
    if (document.querySelector(".footer-section")) {
        gsap.fromTo(".footer-watermark",
            { x: "-20vw" },
            {
                x: "10vw",
                scrollTrigger: {
                    trigger: ".footer-section",
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 1.5
                }
            }
        );

        gsap.fromTo(".caricature-img",
            { y: 30, scale: 0.9 },
            {
                y: 0,
                scale: 1,
                duration: 1.5,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: ".footer-section",
                    start: "top 75%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    }

    // Quick fix: Trigger ScrollTrigger refresh after complete load
    window.addEventListener("load", () => {
        ScrollTrigger.refresh();
    });
});
