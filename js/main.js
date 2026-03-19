/* 
  ==============================================================
  MAIN.JS 
  Core Application Logic, App State, Forms
  ==============================================================
*/

document.addEventListener('DOMContentLoaded', () => {

    // 1. Initialise EmailJS (Please replace these parameters with your real ones)
    // Usage: emailjs.init("YOUR_PUBLIC_KEY");
    try {
        if(typeof emailjs !== 'undefined') {
            emailjs.init("YOUR_PUBLIC_KEY_PLACEHOLDER");
        }
    } catch(err) {
        console.error("EmailJS initialization failed", err);
    }

    // Set Copyright Year
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // Setup Components
    initThemeToggle();
    initTypingEffect();
    initNavbarScroll();
    initMobileNav();
    initScrollProgress();
    initContactForm();

});

// ==========================================
// Page Loader logic (runs on window load)
// ==========================================
window.addEventListener('load', () => {
    // Artificial small delay to ensure loading animation is seen (optional)
    setTimeout(() => {
        const loader = document.querySelector('.loader-wrapper');
        if (loader) {
            // Fade out
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
                // Trigger GSAP hero animation (defined in animations.js)
                if (typeof window.playIntroAnimation === 'function') {
                    window.playIntroAnimation();
                }
            }, 500); // Wait for opacity transition
        }
    }, 800);
});

// ==========================================
// Typing Effect (Hero Section)
// ==========================================
function initTypingEffect() {
    const roles = [
        "AI Enthusiast",
        "Web Developer",
        "ML Explorer",
        "Problem Solver"
    ];
    
    const typingSpan = document.querySelector('.typing-text');
    if (!typingSpan) return;

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
        const currentRole = roles[roleIndex];

        if (isDeleting) {
            // Remove char
            typingSpan.textContent = currentRole.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50; // Faster delete
        } else {
            // Add char
            typingSpan.textContent = currentRole.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 150; // Normal typing
        }

        // Logic to toggle deleting state
        if (!isDeleting && charIndex === currentRole.length) {
            // Pause at end of word
            typingSpeed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            // Move to next word
            roleIndex = (roleIndex + 1) % roles.length;
            typingSpeed = 500; // Pause before typing next word
        }

        setTimeout(type, typingSpeed);
    }

    // Start typing
    setTimeout(type, 1500); // Wait for intro animation
}

// ==========================================
// Navbar Scroll Effect Sticky
// ==========================================
function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Active link highlighting based on scroll position
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    });
}

// ==========================================
// Mobile Nav Toggle
// ==========================================
function initMobileNav() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-link');

    if (!hamburger || !navLinks) return;

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close menu when clicking a link
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });
}

// ==========================================
// Scroll Progress Indicator
// ==========================================
function initScrollProgress() {
    const progressBar = document.querySelector('.scroll-progress-bar');
    if (!progressBar) return;

    window.addEventListener('scroll', () => {
        // Calculate percentage scrolled
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height);
        
        // Use GSAP if available, otherwise just set CSS transform
        if (typeof gsap !== 'undefined') {
            gsap.to(progressBar, {
                scaleX: scrolled,
                duration: 0.1,
                ease: "none"
            });
        } else {
            progressBar.style.transform = `scaleX(${scrolled})`;
        }
    });
}

// ==========================================
// Contact Form Submission (EmailJS)
// ==========================================
function initContactForm() {
    const form = document.getElementById('contactForm');
    const statusDiv = document.querySelector('.form-status');
    const submitBtn = document.querySelector('.submit-btn');

    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Show loading state
        const originalBtnHtml = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        statusDiv.className = 'form-status';
        statusDiv.style.display = 'none';

        // NOTE: USER MUST REPLACE THESE IDs
        // Form structure assumed: name, email, message
        const serviceID = 'YOUR_SERVICE_ID_PLACEHOLDER';
        const templateID = 'YOUR_TEMPLATE_ID_PLACEHOLDER';

        // Fake success for offline mode if emailjs is placeholder
        if(typeof emailjs === 'undefined' || serviceID === 'YOUR_SERVICE_ID_PLACEHOLDER') {
            setTimeout(() => {
                showStatus('success', 'Thank you! Your message has been sent successfully. (Placeholder Mode)');
                form.reset();
                resetBtn();
            }, 1500);
            return;
        }

        // Real EmailJS submission
        emailjs.sendForm(serviceID, templateID, this)
            .then(() => {
                showStatus('success', 'Thank you! Your message has been sent successfully.');
                form.reset();
                resetBtn();
            }, (err) => {
                console.error("FAILED...", err);
                showStatus('error', 'Oops! Something went wrong. Please try again later.');
                resetBtn();
            });

        function showStatus(type, message) {
            statusDiv.textContent = message;
            statusDiv.className = `form-status ${type}`;
        }

        function resetBtn() {
            submitBtn.innerHTML = originalBtnHtml;
            submitBtn.disabled = false;
            
            // Auto hide status after 5s
            setTimeout(() => {
                statusDiv.style.display = 'none';
            }, 5000);
        }
    });
}

// ==========================================
// Theme Toggle with Cool Transition
// ==========================================
function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;
    
    const icon = themeToggle.querySelector('i');
    const transitionOverlay = document.querySelector('.page-transition');
    
    // Check initial theme
    const currentTheme = localStorage.getItem('theme') || 'dark';
    if (currentTheme === 'light') {
        document.body.classList.add('light-theme');
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        // Dispatch event for three-bg.js
        setTimeout(() => document.dispatchEvent(new Event('themeChanged')), 100);
    }

    themeToggle.addEventListener('click', () => {
        // Cool transition effect
        if (typeof gsap !== 'undefined' && transitionOverlay) {
            gsap.to(transitionOverlay, {
                scaleY: 1,
                transformOrigin: "bottom",
                duration: 0.5,
                ease: "power2.inOut",
                onComplete: () => {
                    toggleThemeLogic();
                    
                    // Reveal again
                    gsap.to(transitionOverlay, {
                        scaleY: 0,
                        transformOrigin: "top",
                        duration: 0.5,
                        ease: "power2.inOut",
                        delay: 0.1
                    });
                }
            });
        } else {
            toggleThemeLogic();
        }
    });

    function toggleThemeLogic() {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        
        if (isLight) {
            localStorage.setItem('theme', 'light');
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        } else {
            localStorage.setItem('theme', 'dark');
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        }
        
        document.dispatchEvent(new Event('themeChanged'));
    }
}
