class ImageCarousel {
  constructor() {
    this.currentSlide = 0;
    this.slides = document.querySelectorAll('.image-slide');
    this.dots = document.querySelectorAll('.progress-dot');
    this.totalSlides = this.slides.length;
    this.isTransitioning = false;

    this.init();
  }

  init() {
    if (this.totalSlides === 0) return;

    // Ensure a clean initial state
    this.slides.forEach((s) => s.classList.remove('active', 'prev', 'next'));
    this.dots.forEach((d) => d.classList.remove('active'));
    this.slides[0].classList.add('active');
    if (this.dots[0]) this.dots[0].classList.add('active');

    // Auto-advance slides (guaranteed to run)
    this.startAutoPlay();

    // Add click handlers to dots
    this.dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        if (!this.isTransitioning) {
          this.goToSlide(index);
        }
      });
    });

    // Add particle effect
    this.createParticles();

    // NOTE: intentionally do NOT pause on hover — carousel must never stop
  }

        goToSlide(slideIndex) {
          if (this.isTransitioning || slideIndex === this.currentSlide) return;
          
          this.isTransitioning = true;
          
          // Update classes for smooth transitions
          this.slides.forEach((slide, index) => {
            slide.classList.remove('active', 'prev', 'next');
            
            if (index === slideIndex) {
              slide.classList.add('active');
            } else if (index === this.currentSlide) {
              slide.classList.add(slideIndex > this.currentSlide ? 'prev' : 'next');
            }
          });

          // Update dots
          this.dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === slideIndex);
          });

          this.currentSlide = slideIndex;
          
          // Reset transition lock
          setTimeout(() => {
            this.isTransitioning = false;
          }, 800);
        }

        nextSlide() {
          const nextIndex = (this.currentSlide + 1) % this.totalSlides;
          this.goToSlide(nextIndex);
        }


  startAutoPlay() {
    // clear any previous interval to avoid duplicates
    if (this.autoPlayInterval) clearInterval(this.autoPlayInterval);
    this.autoPlayInterval = setInterval(() => {
      this.nextSlide();
    }, 4000);
  }

  pauseAutoPlay() {
    // left intentionally empty — carousel must never stop
  }

        createParticles() {
          const container = document.querySelector('.hero');
          
          setInterval(() => {
            if (Math.random() > 0.7) {
              const particle = document.createElement('div');
              particle.className = 'particle';
              particle.style.left = Math.random() * 100 + '%';
              particle.style.animationDuration = (Math.random() * 3 + 2) + 's';
              particle.style.animation = 'float linear forwards';
              
              container.appendChild(particle);
              
              setTimeout(() => {
                particle.remove();
              }, 5000);
            }
          }, 500);
        }
      }

      // Initialize carousel when DOM is loaded
      document.addEventListener('DOMContentLoaded', () => {
        new ImageCarousel();
        
        // Handle CTA video background
        const ctaVideo = document.querySelector('.cta-video');
        if (ctaVideo) {
            // Add error handling
            ctaVideo.addEventListener('error', (e) => {
                console.error('Video error:', e);
                // If video fails to load, add a fallback background color
                ctaVideo.parentElement.style.background = '#181e1c';
            });
            
            // Ensure video plays
            ctaVideo.play().catch(error => {
                console.log('Video autoplay failed:', error);
                // If autoplay fails, show a play button or fallback
                ctaVideo.parentElement.style.background = '#181e1c';
            });
            
            // Add loaded class when video is ready
            ctaVideo.addEventListener('loadeddata', () => {
                ctaVideo.parentElement.classList.add('video-loaded');
            });
        }

        // FAQ Functionality
        const faqItems = document.querySelectorAll('.faq-item');
        
        faqItems.forEach(item => {
          const question = item.querySelector('.faq-question');
          
          question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close all other FAQ items
            faqItems.forEach(otherItem => {
              if (otherItem !== item) {
                otherItem.classList.remove('active');
              }
            });
            
            // Toggle current FAQ item
            item.classList.toggle('active');
          });
        });

        // Recent Works Tab Functionality
        const tabButtons = document.querySelectorAll('.recent-tab');
        const workGrid = document.querySelector('.recent-grid');
        const workCards = document.querySelectorAll('.recent-card');
        
        function updateTabIndicator(activeTab) {
            const tabsContainer = document.querySelector('.recent-tabs');
            if (!tabsContainer) return;
            
            // Get the active tab's position relative to the container
            const tabRect = activeTab.getBoundingClientRect();
            const containerRect = tabsContainer.getBoundingClientRect();
            
            // Calculate the position and width
            const left = tabRect.left - containerRect.left + 8;
            const width = tabRect.width - 16;
            
            // For mobile: scroll the active tab into view
            if (window.innerWidth <= 575) {
                const scrollLeft = tabsContainer.scrollLeft;
                const targetScroll = left - (containerRect.width / 2) + (tabRect.width / 2);
                
                tabsContainer.scrollTo({
                    left: scrollLeft + targetScroll,
                    behavior: 'smooth'
                });
            }
            
            // Update CSS custom properties
            requestAnimationFrame(() => {
                tabsContainer.style.setProperty('--indicator-left', `${left}px`);
                tabsContainer.style.setProperty('--indicator-width', `${width}px`);
            });
        }

        function showCategory(category) {
            // Remove active class from all tabs and add to selected
            tabButtons.forEach(btn => {
                if (btn.dataset.category === category) {
                    if (!btn.classList.contains('active')) {
                        // Remove active from all tabs
                        tabButtons.forEach(t => t.classList.remove('active'));
                        // Add active to current tab with a slight delay for smooth transition
                        setTimeout(() => {
                            btn.classList.add('active');
                            // Update the sliding indicator
                            updateTabIndicator(btn);
                        }, 50);
                    }
                }
            });

            // Fade out grid
            workGrid.style.opacity = '0';

            setTimeout(() => {
                // Hide all cards and remove animation class
                workCards.forEach(card => {
                    card.style.display = 'none';
                    card.classList.remove('card-animate');
                });

                // Show cards that match the selected category
                const categoryCards = document.querySelectorAll(`.recent-card[data-category="${category}"]`);
                categoryCards.forEach((card, i) => {
                    card.style.display = 'block';
                    // Restart videos if this is a motion card
                    const video = card.querySelector('video');
                    if (video) {
                        video.currentTime = 0;
                        video.play();
                    }
                    // Stagger animation for premium effect
                    setTimeout(() => {
                        card.classList.add('card-animate');
                    }, 80 * i);
                });

                workGrid.style.opacity = '1';
            }, 300);
        }
        
        // Set initial state and trigger the indicator
        showCategory('brand');
        
        // Position brand tab correctly on mobile
      function scrollTabIntoView(tab) {
        if (window.innerWidth <= 575 && tab) {
          const tabsContainer = document.querySelector('.recent-tabs');
          if (tabsContainer) {
            const tabRect = tab.getBoundingClientRect();
            const containerRect = tabsContainer.getBoundingClientRect();
            const currentScroll = tabsContainer.scrollLeft;
            const targetScroll = currentScroll + (tabRect.left - containerRect.left) - (containerRect.width - tabRect.width) / 2;
            tabsContainer.scrollTo({
              left: targetScroll,
              behavior: 'smooth'
            });
          }
        }
      }

      // On load and resize, scroll brand tab into view
      function ensureBrandTabVisible() {
        const brandTab = document.querySelector('.recent-tab[data-category="brand"]');
        scrollTabIntoView(brandTab);
      }
      ensureBrandTabVisible();
      window.addEventListener('resize', () => {
        clearTimeout(window.__tabPositionTimer);
        window.__tabPositionTimer = setTimeout(ensureBrandTabVisible, 150);
      });
        
        // Add click event listeners to tabs with enhanced mobile scroll
      tabButtons.forEach(tab => {
        tab.addEventListener('click', () => {
          showCategory(tab.dataset.category);
          scrollTabIntoView(tab);
        });
      });
        
        // Update indicator position on window resize
        window.addEventListener('resize', () => {
            const activeTab = document.querySelector('.recent-tab.active');
            if (activeTab) {
                updateTabIndicator(activeTab);
            }
        });

    // Mobile menu toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileClose = document.querySelector('.mobile-close');

    function openMobileMenu() {
      mobileMenu.style.display = 'flex';
      mobileMenu.setAttribute('aria-hidden', 'false');
      mobileToggle.setAttribute('aria-expanded', 'true');
      // lock scroll
      document.body.style.overflow = 'hidden';
      // focus first link
      const firstLink = mobileMenu.querySelector('.mobile-links a');
      if (firstLink) firstLink.focus();
    }

    function closeMobileMenu() {
      mobileMenu.style.display = 'none';
      mobileMenu.setAttribute('aria-hidden', 'true');
      mobileToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      mobileToggle.focus();
    }

    if (mobileToggle && mobileMenu) {
      mobileToggle.addEventListener('click', () => {
        const expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
        if (expanded) closeMobileMenu(); else openMobileMenu();
      });

      if (mobileClose) mobileClose.addEventListener('click', closeMobileMenu);

      // close when clicking outside inner panel
      mobileMenu.addEventListener('click', (e) => {
        if (e.target === mobileMenu) closeMobileMenu();
      });

      // close on escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileMenu.getAttribute('aria-hidden') === 'false') {
          closeMobileMenu();
        }
      });
    }

    /* Mobile-only marquee for .trusted .partners */
    let marqueeInitialized = false;
    let marqueeWrapper = null;

    function initMarquee() {
      const partners = document.querySelector('.trusted .partners');
      if (!partners) return;
      // avoid double init
      if (marqueeInitialized) return;

      // create track
      marqueeWrapper = document.createElement('div');
      marqueeWrapper.className = 'marquee-track';

      // move existing images into track
      const nodes = Array.from(partners.querySelectorAll('img'));
      nodes.forEach(n => marqueeWrapper.appendChild(n.cloneNode(true)));
      // duplicate to create seamless loop
      nodes.forEach(n => marqueeWrapper.appendChild(n.cloneNode(true)));

      // clear partners and append track
      partners.innerHTML = '';
      partners.appendChild(marqueeWrapper);

      marqueeInitialized = true;
    }

    function destroyMarquee() {
      const partners = document.querySelector('.trusted .partners');
      if (!partners || !marqueeInitialized) return;
      // restore original images from first half of track
      const imgs = Array.from(marqueeWrapper.querySelectorAll('img'));
      partners.innerHTML = '';
      imgs.slice(0, imgs.length / 2).forEach(img => partners.appendChild(img.cloneNode(true)));

      marqueeInitialized = false;
      marqueeWrapper = null;
    }

    function checkMarquee() {
      if (window.innerWidth <= 575) initMarquee(); else destroyMarquee();
    }

    // init on load and resize
    checkMarquee();
    window.addEventListener('resize', () => {
      // throttle-ish
      clearTimeout(window.__marqueeResize);
      window.__marqueeResize = setTimeout(checkMarquee, 150);
    });
      });