/* 
  ==============================================================
  ANIMATIONS.JS 
  GSAP ScrollTrigger & Custom Cursor Logic
  ==============================================================
*/

document.addEventListener('DOMContentLoaded', () => {
    
    // Check if GSAP is loaded
    if (typeof gsap === 'undefined') {
        console.error("GSAP is not loaded.");
        return;
    }

    // Register ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    initCustomCursor();
    initScrollAnimations();
    
    // We export a function to be called from main.js when loader finishes
    window.playIntroAnimation = function() {
        const tl = gsap.timeline();
        
        tl.from(".navbar", {
            y: -100,
            opacity: 0,
            duration: 1,
            ease: "power3.out"
        })
        .from(".greeting", {
            y: 20,
            opacity: 0,
            duration: 0.6,
            ease: "power2.out"
        }, "-=0.5")
        .from(".name", {
            y: 30,
            opacity: 0,
            duration: 0.8,
            ease: "back.out(1.7)"
        }, "-=0.4")
        .from(".typing-container", {
            opacity: 0,
            duration: 0.5
        }, "-=0.2")
        .from(".hero-desc", {
            y: 20,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out"
        }, "-=0.3")
        .from(".hero-cta .btn", {
            y: 20,
            opacity: 0,
            duration: 0.6,
            stagger: 0.2,
            ease: "power2.out"
        }, "-=0.4")
        .from(".social-links .social-icon", {
            scale: 0,
            opacity: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: "back.out(2)"
        }, "-=0.2")
        .from(".scroll-indicator", {
            opacity: 0,
            duration: 1
        }, "-=0.2");
    };
});

// ==========================================
// Custom Cursor Functionality
// ==========================================
function initCustomCursor() {
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    
    if (!cursorDot || !cursorOutline) return;

    // Track mouse position
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    
    // Dot position (instant)
    let dotX = mouseX;
    let dotY = mouseY;
    
    // Outline position (lerped)
    let outlineX = mouseX;
    let outlineY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Move dot instantly via set property or GSAP quickSetter
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    });

    // Animation loop for smooth outline trailing
    function animateCursor() {
        // Lerp factor
        const ease = 0.15;
        
        outlineX += (mouseX - outlineX) * ease;
        outlineY += (mouseY - outlineY) * ease;
        
        cursorOutline.style.left = `${outlineX}px`;
        cursorOutline.style.top = `${outlineY}px`;
        
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Add hover effects for interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .project-card, input, textarea');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorOutline.classList.add('cursor-hover');
            cursorDot.style.transform = 'translate(-50%, -50%) scale(1.5)';
        });
        
        el.addEventListener('mouseleave', () => {
            cursorOutline.classList.remove('cursor-hover');
            cursorDot.style.transform = 'translate(-50%, -50%) scale(1)';
        });
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
        cursorDot.style.opacity = '0';
        cursorOutline.style.opacity = '0';
    });
    
    document.addEventListener('mouseenter', () => {
        cursorDot.style.opacity = '1';
        cursorOutline.style.opacity = '1';
    });
}

// ==========================================
// Scroll Animations with ScrollTrigger
// ==========================================
function initScrollAnimations() {
    
    // Animate section titles
    gsap.utils.toArray('.section-title').forEach(title => {
        gsap.from(title, {
            scrollTrigger: {
                trigger: title,
                start: "top 85%",
                toggleActions: "play none none reverse"
            },
            y: 50,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out"
        });
    });

    // About Section
    gsap.from('.about-text', {
        scrollTrigger: {
            trigger: '.about',
            start: "top 75%",
        },
        x: -50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    });

    gsap.from('.stat-card', {
        scrollTrigger: {
            trigger: '.about-stats',
            start: "top 80%",
        },
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.2,
        ease: "back.out(1.5)"
    });

    // Skills Section
    gsap.from('.skill-category', {
        scrollTrigger: {
            trigger: '.skills-grid',
            start: "top 80%",
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power2.out",
        onComplete: animateSkillBars
    });

    // Animate skill progress bars when they come into view
    function animateSkillBars() {
        const progressBars = document.querySelectorAll('.skill-progress');
        progressBars.forEach(bar => {
            const targetWidth = bar.getAttribute('data-width');
            gsap.to(bar, {
                scaleX: parseFloat(targetWidth) / 100, // Converts "85%" to 0.85
                duration: 1.5,
                ease: "power3.out",
                delay: 0.2
            });
        });
    }

    // Experience Timeline Section
    gsap.from('.timeline-item', {
        scrollTrigger: {
            trigger: '.timeline',
            start: "top 80%",
        },
        x: -50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.3,
        ease: "power3.out"
    });

    // Projects Section
    gsap.from('.project-card', {
        scrollTrigger: {
            trigger: '.projects-grid',
            start: "top 80%",
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out"
    });

    // Contact Section
    gsap.from('.contact-info', {
        scrollTrigger: {
            trigger: '.contact',
            start: "top 75%",
        },
        x: -50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    });

    gsap.from('.contact-form', {
        scrollTrigger: {
            trigger: '.contact',
            start: "top 75%",
        },
        x: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    });
}
