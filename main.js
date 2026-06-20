// =========================================
// 1. PAGE TRANSITIONS
// =========================================
const pageTransition = document.querySelector('.page-transition');

// Animate out on load
window.addEventListener('load', () => {
    gsap.to(pageTransition, {
        y: '-100%',
        duration: 1.2,
        ease: 'power4.inOut',
        onComplete: () => {
            document.body.classList.remove('loading');
            initHeroAnimations();
        }
    });
});

// Intercept Links for Animate in
document.querySelectorAll('a.page-link').forEach(link => {
    link.addEventListener('click', function(e) {
        if(this.getAttribute('target') === '_blank' || e.ctrlKey || e.metaKey) return;
        
        e.preventDefault();
        const targetUrl = this.getAttribute('href');
        
        // Reset transition layer
        gsap.set(pageTransition, { y: '100%' });
        
        gsap.to(pageTransition, {
            y: '0%',
            duration: 0.8,
            ease: 'power4.inOut',
            onComplete: () => {
                window.location.href = targetUrl;
            }
        });
    });
});


// =========================================
// 2. LENIS SMOOTH SCROLL
// =========================================
const lenis = new Lenis({
    duration: 1.5,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    smooth: true,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// =========================================
// 3. GSAP SETUP
// =========================================
gsap.registerPlugin(ScrollTrigger);

// =========================================
// 4. MENU OVERLAY INTERACTION
// =========================================
const menuToggle = document.querySelector('.menu-toggle');
const menuOverlay = document.querySelector('.menu-overlay');
const menuItems = document.querySelectorAll('.menu-item');
const menuVideos = document.querySelectorAll('.menu-video');

let isMenuOpen = false;

menuToggle.addEventListener('click', () => {
    isMenuOpen = !isMenuOpen;
    menuToggle.classList.toggle('open');
    
    if (isMenuOpen) {
        // Disable scroll
        lenis.stop();
        
        menuOverlay.classList.add('active');
        
        // Animate menu links staggered
        gsap.to('.menu-item a', {
            y: '0%',
            duration: 1,
            stagger: 0.1,
            ease: 'power4.out',
            delay: 0.3
        });
        
    } else {
        // Enable scroll
        lenis.start();
        
        // Hide menu links then close overlay
        gsap.to('.menu-item a', {
            y: '110%',
            duration: 0.5,
            ease: 'power4.in'
        });
        
        setTimeout(() => {
            menuOverlay.classList.remove('active');
        }, 500);
    }
});

// Menu Video Hover Logic
menuItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
        const videoId = item.getAttribute('data-video');
        
        menuVideos.forEach(vid => vid.classList.remove('active'));
        document.getElementById(videoId).classList.add('active');
    });
});


// =========================================
// 5. CUSTOM CURSOR
// =========================================
const cursor = document.querySelector('.custom-cursor');
const follower = document.querySelector('.custom-cursor-follower');
// Select elements that trigger hover state
const hoverElements = document.querySelectorAll('[data-cursor="hover"], .service-item, .menu-item a, .magnetic-btn, .brand-logo, .menu-toggle');

let mouseX = 0, mouseY = 0;
let cursorX = 0, cursorY = 0;
let followerX = 0, followerY = 0;

window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

gsap.ticker.add(() => {
    cursorX += (mouseX - cursorX) * 0.5;
    cursorY += (mouseY - cursorY) * 0.5;
    
    followerX += (mouseX - followerX) * 0.15;
    followerY += (mouseY - followerY) * 0.15;
    
    gsap.set(cursor, { x: cursorX, y: cursorY });
    gsap.set(follower, { x: followerX, y: followerY });
});

hoverElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
        cursor.classList.add('hover');
        follower.classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hover');
        follower.classList.remove('hover');
    });
});


// =========================================
// 6. HERO & SCROLL ANIMATIONS
// =========================================
function initHeroAnimations() {
    const tl = gsap.timeline();

    if (document.querySelector('.hero-video-wrapper')) {
        tl.to('.hero-video-wrapper', {
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            duration: 2,
            ease: 'power4.inOut'
        })
        .to('.hero-huge-text .line-inner', {
            y: '0%',
            duration: 1.5,
            stagger: 0.15,
            ease: 'power4.out'
        }, "-=1.2")
        .to('.hero-desc, .scroll-indicator', {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power2.out',
            stagger: 0.2
        }, "-=0.5");
    }
    
    if (document.querySelector('.internal-hero')) {
        tl.to('.internal-hero .split-text-anim', {
            opacity: 1,
            duration: 1
        });
    }
}

// Split Text
const splitTexts = document.querySelectorAll('.split-text-anim');
splitTexts.forEach(textEl => {
    const split = new SplitType(textEl, { types: 'lines, words, chars' });
    
    gsap.to(split.chars, {
        opacity: 1,
        stagger: 0.02,
        ease: "none",
        scrollTrigger: {
            trigger: textEl,
            start: "top 80%",
            end: "bottom 50%",
            scrub: true
        }
    });
});

// Image Reveal
const revealContainers = document.querySelectorAll('.img-reveal:not(.hero-video-wrapper)');
revealContainers.forEach((container) => {
    const media = container.querySelector('img, video');
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: container,
            start: "top 85%",
            toggleActions: "play none none reverse"
        }
    });

    tl.set(container, { autoAlpha: 1 });
    tl.fromTo(container, 1.5, { clipPath: "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)" }, { clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)", ease: "power4.inOut" });
    if(media) { tl.fromTo(media, 1.5, { scale: 1.3 }, { scale: 1, ease: "power4.inOut" }, "-=1.5"); }
});

// Parallax
const parallaxElements = document.querySelectorAll('[data-speed]');
parallaxElements.forEach((el) => {
    const speed = parseFloat(el.getAttribute('data-speed')) || 1.2;
    gsap.to(el, {
        y: () => (1 - speed) * (ScrollTrigger.maxScroll(window) - (ScrollTrigger.maxScroll(window) / 2)),
        ease: "none",
        scrollTrigger: {
            trigger: el.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }
    });
});

// =========================================
// 7. SERVICES HOVER MEDIA (if on services page)
// =========================================
const serviceItems = document.querySelectorAll('.service-item');
const hoverMediaReveal = document.querySelector('.hover-media-reveal');

if (serviceItems.length > 0 && hoverMediaReveal) {
    const hoverVideo = document.querySelector('.hover-video-element');
    const hoverImg = document.querySelector('.hover-img-element');

    serviceItems.forEach((item) => {
        item.addEventListener('mouseenter', (e) => {
            const videoUrl = item.getAttribute('data-media');
            const imageUrl = item.getAttribute('data-image');
            
            if (videoUrl) {
                hoverImg.style.display = 'none';
                hoverVideo.style.display = 'block';
                hoverVideo.src = videoUrl;
                hoverVideo.play();
            } else if (imageUrl) {
                hoverVideo.style.display = 'none';
                hoverVideo.pause();
                hoverImg.style.display = 'block';
                hoverImg.style.backgroundImage = `url(${imageUrl})`;
            }

            hoverMediaReveal.classList.add('active');
        });

        item.addEventListener('mousemove', (e) => {
            gsap.to(hoverMediaReveal, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.5,
                ease: "power3.out"
            });
        });

        item.addEventListener('mouseleave', () => {
            hoverMediaReveal.classList.remove('active');
            setTimeout(() => { if(!hoverMediaReveal.classList.contains('active')) hoverVideo.pause(); }, 500);
        });
    });
}
