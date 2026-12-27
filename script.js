// =========================================================================
// GLOBAL FUNCTION: Open Request Quote Modal & Pre-select Service
// Exposed on window so inline onclick="openInquiryModal(...)" always works
// =========================================================================
window.openInquiryModal = function openInquiryModal(serviceName = 'House / Building Wiring') {
    const quoteModal = document.getElementById('quote-modal');
    const modalSelect = document.getElementById('modal-service-select');
    const pageSelect = document.getElementById('service-select');

    const normalize = (str) =>
        (str || '').toLowerCase().replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

    const target = normalize(serviceName);

    const syncSelect = (selectEl) => {
        if (!selectEl) return;
        for (let i = 0; i < selectEl.options.length; i++) {
            const optVal = normalize(selectEl.options[i].value);
            const optText = normalize(selectEl.options[i].text);
            if (
                optVal === target ||
                optText === target ||
                optVal.includes(target) ||
                target.includes(optVal)
            ) {
                selectEl.selectedIndex = i;
                break;
            }
        }
    };

    syncSelect(modalSelect);
    syncSelect(pageSelect);

    if (quoteModal) {
        quoteModal.classList.remove('hidden');
        quoteModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        const nameInput = document.getElementById('modal-name');
        if (nameInput) setTimeout(() => nameInput.focus(), 50);
        return;
    }

    // Fallback: scroll to contact form if modal is not found
    const contact = document.getElementById('contact');
    if (contact) contact.scrollIntoView({ behavior: 'smooth' });
};

// Shared lightbox registry so inline scripts & script.js never double-bind arrows
window.tgLightboxState = window.tgLightboxState || {
    source: 'site', // 'site' | 'panels'
    siteIndex: 0,
    panelIndex: 0,
    siteData: [],
    panelData: [],
};

window.openTgLightbox = function openTgLightbox(source, index) {
    const modal = document.getElementById('lightbox-modal');
    const modalImg = document.getElementById('lightbox-img');
    const modalCaption = document.getElementById('lightbox-caption');
    const state = window.tgLightboxState;
    if (!modal || !modalImg || !modalCaption) return;

    const list = source === 'panels' ? state.panelData : state.siteData;
    if (!list || !list.length) return;

    state.source = source === 'panels' ? 'panels' : 'site';
    const nextIndex = ((index % list.length) + list.length) % list.length;

    if (state.source === 'panels') {
        state.panelIndex = nextIndex;
    } else {
        state.siteIndex = nextIndex;
    }

    const item = list[nextIndex];
    modalImg.src = item.src;
    modalImg.alt = item.title || 'Preview';
    modalCaption.textContent = item.title || '';
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
};

window.closeTgLightbox = function closeTgLightbox() {
    const modal = document.getElementById('lightbox-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
};

window.stepTgLightbox = function stepTgLightbox(delta) {
    const state = window.tgLightboxState;
    if (state.source === 'panels') {
        window.openTgLightbox('panels', state.panelIndex + delta);
    } else {
        window.openTgLightbox('site', state.siteIndex + delta);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // 1. Dynamic copyright year in footer
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // Mobile drawer toggle is handled by the inline iOS-safe script in index.html
    // to avoid conflicting listeners or display overrides.

    // 2. Gallery category filtering (supports both #gallery-slider and #panel-gallery-slider)
    const filterBtns = document.querySelectorAll('.gallery-filter-btn');
    const galleryItems = document.querySelectorAll('#gallery-slider > .gallery-item, #panel-gallery-slider > .gallery-item');

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterBtns.forEach((b) => {
                b.classList.remove('is-active');
                b.classList.add('bg-[#111827]', 'text-slate-300');
            });
            btn.classList.add('is-active');
            btn.classList.remove('bg-[#111827]', 'text-slate-300');

            const filter = btn.getAttribute('data-filter');
            galleryItems.forEach((item) => {
                const cat = item.getAttribute('data-category');
                const match = filter === 'all' || !cat || cat === filter;
                item.classList.toggle('hidden', !match);
                item.classList.toggle('is-filtered-out', !match);
            });
        });
    });

    // 3. Dedicated Control Panel Gallery (assets/panels/p1.png to p13.png) + 5s Auto-Slider
    const PANEL_FILES = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12', 'p13'];
    const panelSlider = document.getElementById('panel-gallery-slider');
    const panelPrev = document.getElementById('panel-prev');
    const panelNext = document.getElementById('panel-next');

    if (panelSlider) {
        const panelData = PANEL_FILES.map((name, idx) => ({
            src: `assets/panels/${name}.png`,
            title: `Control Panel ${idx + 1}`,
        }));
        window.tgLightboxState.panelData = panelData;

        panelSlider.innerHTML = panelData
            .map(
                (item) => `
                <div data-category="panels" class="gallery-item group relative overflow-hidden rounded-2xl border border-slate-300 bg-white cursor-pointer shadow-sm shrink-0 w-full sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] snap-start">
                    <img src="${item.src}" alt="${item.title}" loading="lazy" class="w-full h-64 object-cover object-center transition duration-500 group-hover:scale-105">
                </div>
            `
            )
            .join('');

        panelSlider.querySelectorAll('.gallery-item').forEach((card, idx) => {
            card.addEventListener('click', () => window.openTgLightbox('panels', idx));
        });

        const getPanelStep = () => {
            const firstCard = panelSlider.querySelector('.gallery-item');
            return firstCard ? firstCard.offsetWidth + 24 : 360;
        };

        const slidePanelNext = () => {
            const cards = panelSlider.querySelectorAll('.gallery-item').length;
            if (cards <= 3) return;
            if (panelSlider.scrollLeft + panelSlider.clientWidth >= panelSlider.scrollWidth - 5) {
                panelSlider.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                panelSlider.scrollBy({ left: getPanelStep(), behavior: 'smooth' });
            }
        };

        if (panelNext) {
            panelNext.addEventListener('click', slidePanelNext);
        }

        if (panelPrev) {
            panelPrev.addEventListener('click', () => {
                panelSlider.scrollBy({ left: -getPanelStep(), behavior: 'smooth' });
            });
        }

        // Auto-slide every 5s; pause on hover, touch, or while lightbox is open
        const isLightboxOpen = () => !document.getElementById('lightbox-modal')?.classList.contains('hidden');
        let panelAutoSlide = setInterval(() => {
            if (!isLightboxOpen()) slidePanelNext();
        }, 5000);

        const pausePanelAutoSlide = () => clearInterval(panelAutoSlide);
        const resumePanelAutoSlide = () => {
            clearInterval(panelAutoSlide);
            panelAutoSlide = setInterval(() => {
                if (!isLightboxOpen()) slidePanelNext();
            }, 5000);
        };

        panelSlider.addEventListener('mouseenter', pausePanelAutoSlide);
        panelSlider.addEventListener('mouseleave', resumePanelAutoSlide);
        panelSlider.addEventListener('touchstart', pausePanelAutoSlide, { passive: true });
        panelSlider.addEventListener('touchend', resumePanelAutoSlide, { passive: true });
    }

    // 4. Request Quote popup modal controls
    const quoteModal = document.getElementById('quote-modal');
    const quoteClose = document.getElementById('quote-modal-close');
    const quoteForm = document.getElementById('quote-modal-form');
    const whatsappBtn = document.getElementById('modal-whatsapp-btn');

    const closeQuoteModal = () => {
        if (quoteModal) {
            quoteModal.classList.add('hidden');
            quoteModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    };

    if (quoteClose) quoteClose.addEventListener('click', closeQuoteModal);

    if (quoteModal) {
        quoteModal.addEventListener('click', (e) => {
            if (e.target === quoteModal) closeQuoteModal();
        });
    }

    // Close open modals with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.closeTgLightbox();
            closeQuoteModal();
        }
    });

    // Submit quote from modal (paste your Formspree URL below when deploying)
    const FORMSPREE_ENDPOINT = ''; // e.g. 'https://formspree.io/f/your_id'

    if (quoteForm) {
        quoteForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const service = document.getElementById('modal-service-select')?.value || 'Service';
            const name = document.getElementById('modal-name')?.value.trim() || '';
            const phone = document.getElementById('modal-phone')?.value.trim() || '';
            const city = document.getElementById('modal-city')?.value.trim() || '';
            const details = document.getElementById('modal-details')?.value.trim() || '';

            if (FORMSPREE_ENDPOINT) {
                try {
                    const res = await fetch(FORMSPREE_ENDPOINT, {
                        method: 'POST',
                        headers: {
                            Accept: 'application/json',
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ service, name, phone, city, details }),
                    });
                    if (!res.ok) throw new Error('Submit failed');
                } catch (_) {
                    alert('Email submit mein issue aaya. Aap WhatsApp button se direct bhej sakte hain.');
                    return;
                }
            }

            alert(`Thank you! Your quote request for "${service}" has been received. TriGun Electricals will contact you shortly.`);
            quoteForm.reset();
            closeQuoteModal();
        });
    }

    // Direct WhatsApp quote redirect with clean line breaks (no double encoding)
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', () => {
            const service = document.getElementById('modal-service-select')?.value || '';
            const name = document.getElementById('modal-name')?.value.trim() || 'Customer';
            const phone = document.getElementById('modal-phone')?.value.trim() || '';
            const city = document.getElementById('modal-city')?.value.trim() || '';
            const details = document.getElementById('modal-details')?.value.trim() || '';

            const lines = [
                'Hello TriGun Electricals, *New Quote Request*',
                service ? `- *Service:* ${service}` : '',
                `- *Name:* ${name}`,
                phone ? `- *Phone:* ${phone}` : '',
                city ? `- *City/Area:* ${city}` : '',
                details ? `- *Details:* ${details}` : '',
            ].filter(Boolean);

            const message = encodeURIComponent(lines.join('\n'));
            window.open(`https://wa.me/919877221196?text=${message}`, '_blank', 'noopener,noreferrer');
        });
    }

    // 5. Main Contact Section form handler
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Thank you for contacting TriGun Electricals! Our team will reach out shortly.');
            form.reset();
        });
    }
});