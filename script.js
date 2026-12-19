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

document.addEventListener('DOMContentLoaded', () => {
    // 1. Dynamic copyright year in footer
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // 2. Mobile navigation drawer toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
        mobileMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
        });
    }

    // 3. Gallery category filtering
    const filterBtns = document.querySelectorAll('.gallery-filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterBtns.forEach((b) => {
                b.classList.remove('is-active');
                b.classList.add('bg-slateCard', 'text-slate-300');
            });
            btn.classList.add('is-active');
            btn.classList.remove('bg-slateCard', 'text-slate-300');

            const filter = btn.getAttribute('data-filter');
            galleryItems.forEach((item) => {
                const match = filter === 'all' || item.getAttribute('data-category') === filter;
                item.classList.toggle('hidden', !match);
            });
        });
    });

    // 4. Lightbox modal (Gallery image preview)
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');

    const closeLightbox = () => {
        if (lightboxModal) lightboxModal.classList.add('hidden');
    };

    galleryItems.forEach((item) => {
        item.addEventListener('click', () => {
            const img = item.querySelector('img');
            const title = item.querySelector('h4')?.textContent || '';
            if (lightboxModal && lightboxImg && img) {
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
                if (lightboxCaption) lightboxCaption.textContent = title;
                lightboxModal.classList.remove('hidden');
            }
        });
    });

    if (lightboxClose && lightboxModal) {
        lightboxClose.addEventListener('click', closeLightbox);
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) closeLightbox();
        });
    }

    // 5. Request Quote popup modal controls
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
            closeLightbox();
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
                            'Accept': 'application/json',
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

    // Direct WhatsApp quote redirect with pre-filled details
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', () => {
            const service = document.getElementById('modal-service-select')?.value || '';
            const name = document.getElementById('modal-name')?.value.trim() || 'Customer';
            const phone = document.getElementById('modal-phone')?.value.trim() || '';
            const city = document.getElementById('modal-city')?.value.trim() || '';
            const details = document.getElementById('modal-details')?.value.trim() || '';

            const message =
                `Hello TriGun Electricals,%0A*New Quote Request*%0A` +
                `- *Service:* ${encodeURIComponent(service)}%0A` +
                `- *Name:* ${encodeURIComponent(name)}%0A` +
                `- *Phone:* ${encodeURIComponent(phone)}%0A` +
                `- *City/Area:* ${encodeURIComponent(city)}%0A` +
                `- *Details:* ${encodeURIComponent(details)}`;

            window.open(`https://wa.me/919877221196?text=${message}`, '_blank', 'noopener,noreferrer');
        });
    }

    // 6. Main Contact Section form handler
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Thank you for contacting TriGun Electricals! Our team will reach out shortly.');
            form.reset();
        });
    }
});