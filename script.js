// Smooth scrolling for navigation links
document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(href);
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Waitlist form handling
    const waitlistForm = document.querySelector('.waitlist-form');
    console.log('Waitlist form found:', waitlistForm);
    
    if (waitlistForm) {
        waitlistForm.addEventListener('submit', function(e) {
            console.log('Form submitted!');
            e.preventDefault();
            
            const formData = new FormData(this);
            const email = formData.get('email');
            const plan = formData.get('plan');
            const instagram = formData.get('instagram');
            
            console.log('Form data:', { email, plan, instagram });
            
            // Validate form
            if (!email || !plan) {
                showNotification('Please fill in all required fields.', 'error');
                return;
            }
            
            // Track click in database
            console.log('Tracking waitlist click...');
            trackWaitlistClick(email, plan, instagram);
        });
    } else {
        console.error('Waitlist form not found!');
    }

    // Track waitlist click function
    async function trackWaitlistClick(email, plan, instagram) {
        try {
            const response = await fetch('/api/track-click', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    plan: plan,
                    instagram: instagram
                })
            });

            const result = await response.json();

            if (response.ok) {
                // Update statistics display
                await updateStatisticsDisplay();
                
                // Show success message
                showNotification('Data saved! Redirecting to PayPal for payment...', 'success');
                
                // Redirect to PayPal after a short delay
                setTimeout(() => {
                    window.open('https://paypal.me/jyzustudio/5', '_blank');
                }, 1500);
                
                // Reset form
                const form = document.querySelector('.waitlist-form');
                if (form) form.reset();
                
                console.log('Waitlist signup tracked:', result);
            } else {
                throw new Error(result.error || 'Failed to track signup');
            }
        } catch (error) {
            console.error('Error tracking waitlist click:', error);
            showNotification('There was an error processing your signup. Please try again.', 'error');
        }
    }

    // Update statistics display
    async function updateStatisticsDisplay() {
        try {
            const response = await fetch('/api/stats');
            const stats = await response.json();
            
            if (response.ok) {
                // Update the hero stats
                updateHeroStats(stats.totalClicks, stats.uniqueVisitors);
            }
        } catch (error) {
            console.error('Error fetching statistics:', error);
        }
    }

    // Update hero statistics
    function updateHeroStats(totalClicks, uniqueVisitors) {
        const totalClicksElement = document.getElementById('total-clicks');
        const uniqueVisitorsElement = document.getElementById('unique-visitors');
        
        if (totalClicksElement) {
            totalClicksElement.textContent = totalClicks + '+';
        }
        
        if (uniqueVisitorsElement) {
            uniqueVisitorsElement.textContent = uniqueVisitors + '+';
        }
    }

    // Load initial statistics on page load
    updateStatisticsDisplay();

    // Contact form handling
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const name = formData.get('name');
            const email = formData.get('email');
            const subject = formData.get('subject');
            const message = formData.get('message');
            
            // Validate form
            if (!name || !email || !subject || !message) {
                showNotification('Please fill in all fields.', 'error');
                return;
            }
            
            // Simulate form submission
            showLoading(this);
            
            setTimeout(() => {
                hideLoading(this);
                showNotification('Message sent successfully! We will get back to you soon.', 'success');
                this.reset();
                
                // In a real application, you would send this data to your server
                console.log('Contact form:', {
                    name: name,
                    email: email,
                    subject: subject,
                    message: message,
                    timestamp: new Date().toISOString()
                });
            }, 2000);
        });
    }

    // Add scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animateElements = document.querySelectorAll('.feature-card, .pricing-card, .roadmap-building, .roadmap-character');
    animateElements.forEach(el => {
        observer.observe(el);
    });

    // Add parallax effect to floating cards
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.floating-card');
        
        parallaxElements.forEach((element, index) => {
            const speed = 0.5 + (index * 0.1);
            element.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });

    // Add hover effects to roadmap buildings
    const buildings = document.querySelectorAll('.roadmap-building');
    buildings.forEach(building => {
        building.addEventListener('mouseenter', function() {
            this.style.transform = 'perspective(200px) rotateX(60deg) rotateZ(-15deg) scale(1.2)';
            this.style.transition = 'transform 0.3s ease';
        });
        
        building.addEventListener('mouseleave', function() {
            this.style.transform = 'perspective(200px) rotateX(60deg) rotateZ(-15deg) scale(1)';
        });
    });

    // Add click effects to pricing cards
    const pricingCards = document.querySelectorAll('.pricing-card');
    pricingCards.forEach(card => {
        card.addEventListener('click', function() {
            // Remove active class from all cards
            pricingCards.forEach(c => c.classList.remove('active'));
            // Add active class to clicked card
            this.classList.add('active');
            
            // Scroll to waitlist section
            const waitlistSection = document.querySelector('#waitlist');
            if (waitlistSection) {
                waitlistSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add typing animation to hero title
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const text = heroTitle.textContent;
        heroTitle.textContent = '';
        
        let i = 0;
        const typeWriter = () => {
            if (i < text.length) {
                heroTitle.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 50);
            }
        };
        
        // Start typing animation after a short delay
        setTimeout(typeWriter, 1000);
    }

    // Add counter animation to stats
    const statNumbers = document.querySelectorAll('.stat-number');
    const animateCounter = (element, target) => {
        let count = 0;
        const increment = target / 100;
        const timer = setInterval(() => {
            count += increment;
            if (count >= target) {
                element.textContent = target + (target === 500 ? '+' : '');
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(count) + (target === 500 ? '+' : '');
            }
        }, 20);
    };

    // Trigger counter animation when stats section is visible
    const statsObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const numbers = entry.target.querySelectorAll('.stat-number');
                numbers.forEach((number, index) => {
                    const targets = [500, 1, 5];
                    setTimeout(() => {
                        animateCounter(number, targets[index]);
                    }, index * 200);
                });
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) {
        statsObserver.observe(heroStats);
    }

    // Add floating animation to characters
    const characters = document.querySelectorAll('.roadmap-character');
    characters.forEach((character, index) => {
        character.style.animationDelay = `${index * 0.5}s`;
    });

    // Add progress bar animation
    const progressCards = document.querySelectorAll('.progress-card');
    progressCards.forEach(card => {
        const percentage = card.querySelector('.progress-percentage');
        const value = parseInt(percentage.textContent);
        
        // Create progress bar
        const progressBar = document.createElement('div');
        progressBar.className = 'progress-bar';
        progressBar.style.cssText = `
            width: 100%;
            height: 4px;
            background: rgba(255, 140, 66, 0.2);
            border-radius: 2px;
            margin-top: 8px;
            overflow: hidden;
        `;
        
        const progressFill = document.createElement('div');
        progressFill.style.cssText = `
            width: 0%;
            height: 100%;
            background: linear-gradient(90deg, #FF8C42, #FF69B4);
            border-radius: 2px;
            transition: width 2s ease;
        `;
        
        progressBar.appendChild(progressFill);
        card.appendChild(progressBar);
        
        // Animate progress bar when card is visible
        const progressObserver = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        progressFill.style.width = value + '%';
                    }, 500);
                    progressObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        progressObserver.observe(card);
    });
});

// Utility functions
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : '#f44336'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
        font-weight: 500;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

function showLoading(form) {
    const button = form.querySelector('button[type="submit"]');
    const originalText = button.innerHTML;
    
    button.disabled = true;
    button.innerHTML = `
        <span class="loading-spinner"></span>
        Processing...
    `;
    
    // Add loading spinner styles
    const style = document.createElement('style');
    style.textContent = `
        .loading-spinner {
            display: inline-block;
            width: 16px;
            height: 16px;
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            border-top-color: white;
            animation: spin 1s ease-in-out infinite;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
    
    // Store original text for later restoration
    button.dataset.originalText = originalText;
}

function hideLoading(form) {
    const button = form.querySelector('button[type="submit"]');
    const originalText = button.dataset.originalText;
    
    button.disabled = false;
    button.innerHTML = originalText;
}

// Add CSS for animations
const animationStyles = `
    .animate-in {
        animation: slideInUp 0.8s ease forwards;
    }
    
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .pricing-card.active {
        transform: scale(1.05) translateY(-10px) !important;
        box-shadow: 0 25px 50px rgba(255, 140, 66, 0.3) !important;
        border: 3px solid var(--accent-orange);
    }
    
    .feature-card:hover,
    .pricing-card:hover {
        transform: translateY(-10px);
        box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
    }
    
    .roadmap-building:hover {
        transform: perspective(200px) rotateX(60deg) rotateZ(-15deg) scale(1.2) !important;
        transition: transform 0.3s ease;
    }
`;

// Inject animation styles
const styleSheet = document.createElement('style');
styleSheet.textContent = animationStyles;
document.head.appendChild(styleSheet);

// Add smooth scrolling polyfill for older browsers
if (!('scrollBehavior' in document.documentElement.style)) {
    const smoothScrollPolyfill = `
        function smoothScrollTo(target, duration = 800) {
            const targetPosition = target.offsetTop;
            const startPosition = window.pageYOffset;
            const distance = targetPosition - startPosition;
            let startTime = null;
            
            function animation(currentTime) {
                if (startTime === null) startTime = currentTime;
                const timeElapsed = currentTime - startTime;
                const run = ease(timeElapsed, startPosition, distance, duration);
                window.scrollTo(0, run);
                if (timeElapsed < duration) requestAnimationFrame(animation);
            }
            
            function ease(t, b, c, d) {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t + b;
                t--;
                return -c / 2 * (t * (t - 2) - 1) + b;
            }
            
            requestAnimationFrame(animation);
        }
    `;
    
    const script = document.createElement('script');
    script.textContent = smoothScrollPolyfill;
    document.head.appendChild(script);
}
