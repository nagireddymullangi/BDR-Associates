(function () {
    'use strict';

    var THEME_KEY = 'bdr-theme';
    var THEME_COLORS = {
        navy: '#1a3a5c',
        dark: '#0b1120',
        emerald: '#064e3b',
        plum: '#2e1065'
    };

    function applyTheme(theme) {
        var valid = THEME_COLORS[theme] ? theme : 'navy';
        document.documentElement.setAttribute('data-theme', valid);
        try {
            localStorage.setItem(THEME_KEY, valid);
        } catch (e) {
            // Ignore storage restrictions
        }

        var metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.setAttribute('content', THEME_COLORS[valid]);
        }

        document.querySelectorAll('.theme-btn').forEach(function (btn) {
            var isActive = btn.getAttribute('data-theme-value') === valid;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });
    }

    function initThemeSwitcher() {
        var saved = 'navy';
        try {
            saved = localStorage.getItem(THEME_KEY) || 'navy';
        } catch (e) {
            saved = 'navy';
        }
        applyTheme(saved);

        document.querySelectorAll('.theme-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                applyTheme(this.getAttribute('data-theme-value'));
            });
        });
    }

    function initLoadingScreen() {
        var loadingScreen = document.getElementById('loadingScreen');
        if (!loadingScreen) return;
        window.addEventListener('load', function () {
            setTimeout(function () {
                loadingScreen.classList.add('hidden');
            }, 300);
        });
    }

    function initNavigation() {
        var menuToggle = document.getElementById('menuToggle');
        var navMenu = document.getElementById('navMenu');
        var menuOverlay = document.getElementById('menuOverlay');
        var header = document.getElementById('header');

        function closeMenu() {
            if (!menuToggle || !navMenu || !menuOverlay) return;
            menuToggle.classList.remove('active');
            menuToggle.setAttribute('aria-expanded', 'false');
            navMenu.classList.remove('open');
            menuOverlay.classList.remove('open');
            document.body.style.overflow = '';
        }

        if (menuToggle && navMenu && menuOverlay) {
            menuToggle.addEventListener('click', function () {
                var isOpen = !navMenu.classList.contains('open');
                this.classList.toggle('active', isOpen);
                this.setAttribute('aria-expanded', String(isOpen));
                navMenu.classList.toggle('open', isOpen);
                menuOverlay.classList.toggle('open', isOpen);
                document.body.style.overflow = isOpen ? 'hidden' : '';
            });

            menuOverlay.addEventListener('click', closeMenu);

            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && navMenu.classList.contains('open')) {
                    closeMenu();
                    menuToggle.focus();
                }
            });

            navMenu.querySelectorAll('li').forEach(function (item) {
                var link = item.querySelector(':scope > a');
                var dropdown = item.querySelector(':scope > .dropdown, :scope > .sub-dropdown');
                if (dropdown && link) {
                    link.addEventListener('click', function (e) {
                        if (window.innerWidth <= 900) {
                            e.preventDefault();
                            dropdown.classList.toggle('open');
                        }
                    });
                }
            });
        }

        if (header) {
            var onScrollHeader = function () {
                header.classList.toggle('scrolled', window.pageYOffset > 30);
            };
            window.addEventListener('scroll', onScrollHeader, { passive: true });
            onScrollHeader();
        }

        document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
            anchor.addEventListener('click', function (e) {
                var targetId = this.getAttribute('href');
                if (!targetId || targetId.length <= 1) return;
                var target = document.querySelector(targetId);
                if (!target) return;
                e.preventDefault();
                var headerHeight = header ? header.offsetHeight : 0;
                var top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 12;
                window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
                closeMenu();
            });
        });
    }

    function initScrollTop() {
        var scrollTopBtn = document.getElementById('scrollTop');
        if (!scrollTopBtn) return;

        var toggleVisibility = function () {
            scrollTopBtn.classList.toggle('visible', window.pageYOffset > 320);
        };
        window.addEventListener('scroll', toggleVisibility, { passive: true });
        toggleVisibility();

        scrollTopBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    function initScrollAnimations() {
        var animatedElements = document.querySelectorAll('.animate-on-scroll');
        if (!animatedElements.length) return;

        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animated');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

            animatedElements.forEach(function (el) {
                observer.observe(el);
            });
        } else {
            animatedElements.forEach(function (el) {
                el.classList.add('animated');
            });
        }
    }

    function initHeroSlider() {
        var slides = document.querySelectorAll('.hero-slider .slide');
        var dots = document.querySelectorAll('.slider-dots .dot');
        var nextBtn = document.getElementById('sliderNext');
        var prevBtn = document.getElementById('sliderPrev');
        if (!slides.length) return;

        var currentSlide = 0;
        var slideInterval = null;
        var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function showSlide(index) {
            currentSlide = (index + slides.length) % slides.length;
            slides.forEach(function (s, idx) {
                s.classList.toggle('active', idx === currentSlide);
            });
            dots.forEach(function (d, idx) {
                var active = idx === currentSlide;
                d.classList.toggle('active', active);
                d.setAttribute('aria-current', String(active));
            });
        }

        function startSlider() {
            if (reducedMotion) return;
            slideInterval = setInterval(function () {
                showSlide(currentSlide + 1);
            }, 5500);
        }

        function resetSlider() {
            clearInterval(slideInterval);
            startSlider();
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', function () {
                showSlide(currentSlide + 1);
                resetSlider();
            });
        }
        if (prevBtn) {
            prevBtn.addEventListener('click', function () {
                showSlide(currentSlide - 1);
                resetSlider();
            });
        }
        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                showSlide(parseInt(this.getAttribute('data-slide'), 10) || 0);
                resetSlider();
            });
        });

        startSlider();
    }

    function initCalculators() {
        var loanAmountEl = document.getElementById('loanAmount');
        var interestRateEl = document.getElementById('interestRate');
        var loanTenureEl = document.getElementById('loanTenure');
        var emiAmountEl = document.getElementById('emiAmount');

        function calculateEMI() {
            if (!loanAmountEl || !interestRateEl || !loanTenureEl || !emiAmountEl) return;
            var P = parseFloat(loanAmountEl.value);
            var annualRate = parseFloat(interestRateEl.value);
            var N = parseInt(loanTenureEl.value, 10);

            if (isNaN(P) || isNaN(annualRate) || isNaN(N) || P <= 0 || annualRate < 0 || N <= 0) {
                emiAmountEl.textContent = 'Enter valid values';
                return;
            }

            var R = annualRate / 12 / 100;
            var EMI = R === 0 ? P / N : P * R * Math.pow(1 + R, N) / (Math.pow(1 + R, N) - 1);
            var totalPayment = EMI * N;
            var totalInterest = totalPayment - P;

            emiAmountEl.textContent = '₹ ' + Math.round(EMI).toLocaleString('en-IN');

            var principalEl = document.getElementById('emiPrincipal');
            var interestEl = document.getElementById('emiInterest');
            var totalEl = document.getElementById('emiTotal');
            var barEl = document.getElementById('emiPrincipalBar');

            if (principalEl) principalEl.textContent = '₹ ' + Math.round(P).toLocaleString('en-IN');
            if (interestEl) interestEl.textContent = '₹ ' + Math.round(totalInterest).toLocaleString('en-IN');
            if (totalEl) totalEl.textContent = '₹ ' + Math.round(totalPayment).toLocaleString('en-IN');
            if (barEl && totalPayment > 0) {
                barEl.style.width = Math.round((P / totalPayment) * 100) + '%';
            }
        }

        if (loanAmountEl && interestRateEl && loanTenureEl) {
            [loanAmountEl, interestRateEl, loanTenureEl].forEach(function (el) {
                el.addEventListener('input', calculateEMI);
            });
            var calcBtn = document.getElementById('calcEmiBtn');
            if (calcBtn) calcBtn.addEventListener('click', calculateEMI);
            calculateEMI();
        }

        // GST Calculator (on calculators.html)
        var gstAmountEl = document.getElementById('gstAmount');
        var gstRateEl = document.getElementById('gstRate');
        var gstModeEl = document.getElementById('gstMode');

        function calculateGST() {
            if (!gstAmountEl || !gstRateEl || !gstModeEl) return;
            var amount = parseFloat(gstAmountEl.value);
            var rate = parseFloat(gstRateEl.value);
            var mode = gstModeEl.value;
            var netEl = document.getElementById('gstNetAmount');
            var taxEl = document.getElementById('gstTaxAmount');
            var grossEl = document.getElementById('gstGrossAmount');
            var splitEl = document.getElementById('gstSplitInfo');

            if (isNaN(amount) || amount < 0 || isNaN(rate)) {
                if (grossEl) grossEl.textContent = 'Enter valid amount';
                return;
            }

            var net, tax, gross;
            if (mode === 'inclusive') {
                gross = amount;
                net = amount / (1 + rate / 100);
                tax = gross - net;
            } else {
                net = amount;
                tax = amount * (rate / 100);
                gross = net + tax;
            }

            if (netEl) netEl.textContent = '₹ ' + net.toLocaleString('en-IN', { maximumFractionDigits: 2 });
            if (taxEl) taxEl.textContent = '₹ ' + tax.toLocaleString('en-IN', { maximumFractionDigits: 2 });
            if (grossEl) grossEl.textContent = '₹ ' + gross.toLocaleString('en-IN', { maximumFractionDigits: 2 });
            if (splitEl) {
                var half = (tax / 2).toLocaleString('en-IN', { maximumFractionDigits: 2 });
                splitEl.textContent = 'CGST: ₹ ' + half + ' · SGST: ₹ ' + half;
            }
        }

        if (gstAmountEl && gstRateEl && gstModeEl) {
            [gstAmountEl, gstRateEl, gstModeEl].forEach(function (el) {
                el.addEventListener('input', calculateGST);
                el.addEventListener('change', calculateGST);
            });
            calculateGST();
        }
    }

    function initResourceFilters() {
        var tabs = document.querySelectorAll('.knowledge-tab');
        var cards = document.querySelectorAll('.knowledge-card');
        if (!tabs.length || !cards.length) return;

        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                var category = this.getAttribute('data-tab');
                tabs.forEach(function (t) {
                    t.classList.remove('active');
                    t.setAttribute('aria-pressed', 'false');
                });
                this.classList.add('active');
                this.setAttribute('aria-pressed', 'true');
                cards.forEach(function (card) {
                    card.hidden = category !== 'all' && card.getAttribute('data-category') !== category;
                });
            });
        });
    }

    function initCaseFilters() {
        var buttons = document.querySelectorAll('.case-filter');
        var searchInput = document.getElementById('caseSearch');
        var cards = document.querySelectorAll('.case-card');
        var noResults = document.getElementById('noCaseResults');
        if (!buttons.length || !cards.length) return;

        var activeFilter = 'all';

        function applyCaseFilters() {
            var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
            var visible = 0;

            cards.forEach(function (card) {
                var cat = card.getAttribute('data-category') || '';
                var text = ((card.getAttribute('data-search') || '') + ' ' + card.textContent).toLowerCase();
                var matchesCat = activeFilter === 'all' || cat === activeFilter;
                var matchesQuery = !query || text.indexOf(query) !== -1;
                var show = matchesCat && matchesQuery;
                card.hidden = !show;
                if (show) visible++;
            });

            if (noResults) {
                noResults.hidden = visible > 0;
            }
        }

        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                activeFilter = this.getAttribute('data-filter') || 'all';
                buttons.forEach(function (b) {
                    var isCurrent = b === btn;
                    b.classList.toggle('active', isCurrent);
                    b.setAttribute('aria-pressed', String(isCurrent));
                });
                applyCaseFilters();
            });
        });

        if (searchInput) {
            searchInput.addEventListener('input', applyCaseFilters);
        }
    }

    function initContactForm() {
        var form = document.getElementById('contactForm');
        var serviceSelect = document.getElementById('service');
        if (serviceSelect) {
            var requestedService = new URLSearchParams(window.location.search).get('service');
            if (requestedService && Array.prototype.some.call(serviceSelect.options, function (opt) {
                return opt.value === requestedService;
            })) {
                serviceSelect.value = requestedService;
            }
        }

        if (!form) return;
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var formData = new FormData(form);
            var name = ((formData.get('firstName') || '') + ' ' + (formData.get('lastName') || '')).trim();
            var service = formData.get('service') || 'General enquiry';
            var subject = 'Website enquiry - ' + service;
            var body = [
                'Name: ' + name,
                'Email: ' + (formData.get('email') || ''),
                'Phone: ' + (formData.get('phone') || ''),
                'Service: ' + service,
                '',
                'Message:',
                formData.get('message') || ''
            ].join('\n');

            var statusEl = document.getElementById('formStatus');
            if (statusEl) {
                statusEl.textContent = 'Opening your email application with the enquiry details. Please send the draft to complete your enquiry.';
            }
            window.location.href = 'mailto:cabdr47@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        });
    }

    function initYear() {
        var year = String(new Date().getFullYear());
        var byId = document.getElementById('currentYear');
        if (byId) byId.textContent = year;
        document.querySelectorAll('.current-year').forEach(function (el) {
            el.textContent = year;
        });
    }

    initThemeSwitcher();
    initLoadingScreen();
    initNavigation();
    initScrollTop();
    initScrollAnimations();
    initHeroSlider();
    initCalculators();
    initResourceFilters();
    initCaseFilters();
    initContactForm();
    initYear();
})();
