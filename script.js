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
    }, 2000);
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

        // --- Lazy-load images and defer video source loading to reduce initial payload ---
        (function setupLazyMedia() {
          // Images: soft lazy attributes
          const imgs = Array.from(document.querySelectorAll('img'));
          imgs.forEach(img => {
            // keep critical images eager (logo)
            if (img.closest('.logo') || img.closest('.progress-indicators')) {
              img.loading = 'eager';
            } else {
              img.loading = 'lazy';
            }
            img.decoding = 'async';
          });

          // Videos: defer heavy source loading until the element is visible
          const videos = Array.from(document.querySelectorAll('video'));
          videos.forEach(video => {
            // store original source URLs and remove them to avoid immediate download
            Array.from(video.querySelectorAll('source')).forEach(s => {
              if (s.src) {
                s.dataset.src = s.src;
                s.removeAttribute('src');
              }
            });
            // avoid browser preloading full video
            try { video.preload = 'none'; } catch (e) {}
          });

          // Use IntersectionObserver to load videos when they enter viewport
          if ('IntersectionObserver' in window) {
            const vidObserver = new IntersectionObserver((entries, obs) => {
              entries.forEach(entry => {
                if (entry.isIntersecting) {
                  const v = entry.target;
                  Array.from(v.querySelectorAll('source')).forEach(s => {
                    if (s.dataset.src && !s.src) s.src = s.dataset.src;
                  });
                  // instruct browser to load the now-assigned sources
                  try { v.load(); } catch (e) {}
                  // autoplay if originally intended
                  if (v.hasAttribute('autoplay') || v.dataset.autoplay === 'true') {
                    v.play().catch(() => {});
                  }
                  obs.unobserve(v);
                }
              });
            }, { threshold: 0.5 });

            videos.forEach(v => vidObserver.observe(v));
          } else {
            // fallback: restore sources immediately
            videos.forEach(v => {
              Array.from(v.querySelectorAll('source')).forEach(s => {
                if (s.dataset.src && !s.src) s.src = s.dataset.src;
              });
              try { v.load(); } catch (e) {}
            });
          }
        })();
        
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
                    // Show the video area even if autoplay is blocked so the section isn't blank
                    try { ctaVideo.parentElement.classList.add('video-loaded'); } catch(e){}
            });
            
            // Add loaded class when video is ready
            ctaVideo.addEventListener('loadeddata', () => {
                ctaVideo.parentElement.classList.add('video-loaded');
            });
            // Fallback: if loadeddata doesn't fire within 2s, reveal the section anyway
            setTimeout(() => {
              if (!ctaVideo.parentElement.classList.contains('video-loaded')) {
                try { ctaVideo.parentElement.classList.add('video-loaded'); } catch(e){}
              }
            }, 2000);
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

    function toggleMobileMenu() {
      const isMenuOpen = mobileToggle.classList.contains('active');
      
      if (!isMenuOpen) {
        // Opening the menu
        mobileMenu.style.display = 'block';
        // Force a reflow to ensure the display change takes effect
        mobileMenu.offsetHeight;
        mobileToggle.classList.add('active');
        mobileMenu.classList.add('active');
        document.body.style.overflow = 'hidden';
        mobileMenu.setAttribute('aria-hidden', 'false');
        mobileToggle.setAttribute('aria-expanded', 'true');
        
        // Add animation delays to links
        const links = mobileMenu.querySelectorAll('.mobile-links a');
        links.forEach((link, index) => {
          link.style.setProperty('--index', index + 1);
        });
      } else {
        // Closing the menu
        mobileToggle.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
        mobileMenu.setAttribute('aria-hidden', 'true');
        mobileToggle.setAttribute('aria-expanded', 'false');
        
        // Wait for animation to finish before hiding the menu
        setTimeout(() => {
          if (!mobileToggle.classList.contains('active')) {
            mobileMenu.style.display = 'none';
          }
        }, 500); // Match the CSS transition duration
      }
    }

    if (mobileToggle && mobileMenu) {
      mobileToggle.addEventListener('click', toggleMobileMenu);

      // Close on clicking a link in the menu
      mobileMenu.querySelectorAll('.mobile-links a').forEach(link => {
        link.addEventListener('click', toggleMobileMenu);
      });

      // Close on escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileToggle.classList.contains('active')) {
          toggleMobileMenu();
        }
      });

      // Close when clicking outside the menu
      document.addEventListener('click', (e) => {
        const isClickInsideMenu = mobileMenu.contains(e.target);
        const isClickOnToggle = mobileToggle.contains(e.target);
        if (!isClickInsideMenu && !isClickOnToggle && mobileToggle.classList.contains('active')) {
          toggleMobileMenu();
        }
      });
    }

    /* Marquee for .trusted .partners */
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

      // Create a clone of the marquee track for smooth infinite scroll on larger screens
      // On small screens (mobile) we don't append the clone to avoid a stacked duplicate
      if (window.innerWidth >= 768) {
        const clone = marqueeWrapper.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        partners.appendChild(clone);
      }

      marqueeInitialized = true;
    }

    // init marquee on load
    initMarquee();
      });