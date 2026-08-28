/**
 * ShopKart - Offers & Coupons Interactive Module
 * Pure frontend vanilla JavaScript for promotional offers, discount codes, 
 * clipboard copying, and validation logic.
 */

// Global App Namespace
const ShopKartOffers = (function () {
    // Current application reference date for expiry calculation (28 August 2026)
    const REFERENCE_DATE = new Date('2026-08-28T00:00:00');

    // 1. Coupon Data Store
    const couponsData = [
        {
            code: 'SAVE10',
            discount: 10,
            description: 'Get 10% discount on all orders. Valid sitewide with no minimum spend.',
            expiryDate: '30 August 2026',
            expiresAt: '2026-08-30',
            category: 'sitewide',
            tag: 'POPULAR'
        },
        {
            code: 'SAVE20',
            discount: 20,
            description: 'Get 20% discount on your order across electronics, fashion & accessories.',
            expiryDate: '30 August 2026',
            expiresAt: '2026-08-30',
            category: 'sitewide',
            tag: 'BESTSELLER'
        },
        {
            code: 'FESTIVE25',
            discount: 25,
            description: 'Special Mega Festive Bonanza! Flat 25% OFF on home & kitchen essentials.',
            expiryDate: '15 September 2026',
            expiresAt: '2026-09-15',
            category: 'special',
            tag: 'FESTIVE'
        },
        {
            code: 'SUPER50',
            discount: 50,
            description: 'Flat 50% discount on selected clearance and seasonal fashion catalog.',
            expiryDate: '05 September 2026',
            expiresAt: '2026-09-05',
            category: 'category',
            tag: '50% OFF'
        },
        {
            code: 'WELCOME15',
            discount: 15,
            description: 'Exclusive welcome voucher for new ShopKart members on first purchase.',
            expiryDate: '31 December 2026',
            expiresAt: '2026-12-31',
            category: 'special',
            tag: 'NEW USER'
        },
        {
            code: 'EXPIRED30',
            discount: 30,
            description: 'Flash mid-summer clearance offer (Past promotional coupon).',
            expiryDate: '15 August 2026',
            expiresAt: '2026-08-15',
            category: 'special',
            tag: 'EXPIRED'
        }
    ];

    // State Variables
    let appliedCoupon = null;
    let currentFilter = 'all';
    const sampleSubtotal = 2499.00;

    // DOM Elements Cache
    let dom = {};

    /**
     * Initializes the module once the DOM is loaded.
     */
    function init() {
        cacheDom();
        bindEvents();
        renderCoupons();
    }

    /**
     * Cache DOM references
     */
    function cacheDom() {
        dom.couponInput = document.getElementById('coupon-input');
        dom.btnApply = document.getElementById('btn-apply-coupon');
        dom.btnClearInput = document.getElementById('btn-clear-input');
        dom.feedbackBanner = document.getElementById('coupon-feedback');
        dom.feedbackIcon = document.getElementById('feedback-icon');
        dom.feedbackTitle = document.getElementById('feedback-title');
        dom.feedbackDesc = document.getElementById('feedback-desc');
        dom.appliedCard = document.getElementById('applied-coupon-card');
        dom.appliedCodeName = document.getElementById('applied-code-name');
        dom.appliedCodeDesc = document.getElementById('applied-code-desc');
        dom.appliedDiscountText = document.getElementById('applied-discount-text');
        dom.calcPercent = document.getElementById('calc-percent');
        dom.calcDiscount = document.getElementById('calc-discount');
        dom.calcTotal = document.getElementById('calc-total');
        dom.couponsGrid = document.getElementById('coupons-grid');
        dom.filterTabs = document.querySelectorAll('.filter-tab');
        dom.faqItems = document.querySelectorAll('.faq-item');
        dom.toastContainer = document.getElementById('toast-container');
    }

    /**
     * Attach Event Listeners
     */
    function bindEvents() {
        // Apply Coupon Click
        if (dom.btnApply) {
            dom.btnApply.addEventListener('click', handleApplyCoupon);
        }

        // Input Enter Key Press
        if (dom.couponInput) {
            dom.couponInput.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyCoupon();
                }
            });

            // Input Change / Typing
            dom.couponInput.addEventListener('input', function () {
                if (dom.btnClearInput) {
                    dom.btnClearInput.style.display = dom.couponInput.value.trim() ? 'block' : 'none';
                }
            });
        }

        // Clear Input Button Click
        if (dom.btnClearInput) {
            dom.btnClearInput.addEventListener('click', function () {
                dom.couponInput.value = '';
                dom.btnClearInput.style.display = 'none';
                dom.couponInput.focus();
            });
        }

        // Filter Tabs
        dom.filterTabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                dom.filterTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentFilter = tab.getAttribute('data-filter') || 'all';
                renderCoupons();
            });
        });

        // FAQ Accordion
        dom.faqItems.forEach(function (item) {
            const questionBtn = item.querySelector('.faq-question');
            if (questionBtn) {
                questionBtn.addEventListener('click', function () {
                    const isActive = item.classList.contains('active');
                    // Close others
                    dom.faqItems.forEach(i => {
                        i.classList.remove('active');
                        const btn = i.querySelector('.faq-question');
                        if (btn) btn.setAttribute('aria-expanded', 'false');
                    });

                    if (!isActive) {
                        item.classList.add('active');
                        questionBtn.setAttribute('aria-expanded', 'true');
                    }
                });
            }
        });
    }

    /**
     * Check if a coupon is expired
     */
    function isCouponExpired(coupon) {
        const expiryDate = new Date(coupon.expiresAt + 'T23:59:59');
        return expiryDate < REFERENCE_DATE;
    }

    /**
     * Render the Available Coupon Cards Grid
     */
    function renderCoupons() {
        if (!dom.couponsGrid) return;

        const filtered = couponsData.filter(function (c) {
            if (currentFilter === 'all') return true;
            return c.category === currentFilter;
        });

        if (filtered.length === 0) {
            dom.couponsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 2.5rem 1rem; color: var(--text-muted);">
                    <p>No coupons found for the selected category.</p>
                </div>
            `;
            return;
        }

        let html = '';

        filtered.forEach(function (coupon) {
            const expired = isCouponExpired(coupon);
            const tagClass = expired ? 'tag-expired' : (coupon.tag === 'FESTIVE' || coupon.tag === '50% OFF' ? 'tag-hot' : 'tag-active');
            const cardClass = expired ? 'coupon-card card-expired' : 'coupon-card';

            html += `
                <article class="${cardClass}">
                    <div class="coupon-card-header">
                        <div class="coupon-discount-badge">${coupon.discount}% OFF</div>
                        <span class="badge-tag ${tagClass}">${coupon.tag}</span>
                    </div>

                    <div class="coupon-code-container">
                        <span class="coupon-code-text">${escapeHtml(coupon.code)}</span>
                        <button type="button" class="btn-card-copy" onclick="ShopKartOffers.copyToClipboard('${coupon.code}', this)" title="Copy ${coupon.code} to clipboard">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                            <span>Copy Code</span>
                        </button>
                    </div>

                    <div class="coupon-card-body">
                        <p class="coupon-card-description">${escapeHtml(coupon.description)}</p>
                        <div class="coupon-expiry-row ${expired ? 'expiry-expired' : ''}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <polyline points="12 6 12 12 16 14"></polyline>
                            </svg>
                            <span>${expired ? 'Expired on' : 'Valid until'} ${escapeHtml(coupon.expiryDate)}</span>
                        </div>
                    </div>

                    <div class="coupon-card-footer">
                        <button type="button" class="btn btn-outline btn-apply-card" onclick="ShopKartOffers.quickApply('${coupon.code}')">
                            ${expired ? 'Test Code' : 'Apply Code'}
                        </button>
                    </div>
                </article>
            `;
        });

        dom.couponsGrid.innerHTML = html;
    }

    /**
     * Copy coupon code to clipboard with visual feedback
     */
    function copyToClipboard(code, buttonElement) {
        if (!code) return;

        // Try modern Clipboard API, fallback to textarea execCommand
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code).then(() => {
                handleCopySuccess(code, buttonElement);
            }).catch(() => {
                fallbackCopy(code, buttonElement);
            });
        } else {
            fallbackCopy(code, buttonElement);
        }
    }

    /**
     * Fallback copy method for older browsers or restricted contexts
     */
    function fallbackCopy(code, buttonElement) {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            handleCopySuccess(code, buttonElement);
        } catch (err) {
            showToast('Copy Failed', 'Unable to copy to clipboard', 'error');
        }
        document.body.removeChild(textarea);
    }

    /**
     * Visual button feedback after copying
     */
    function handleCopySuccess(code, buttonElement) {
        // Auto-fill input field for smooth user experience
        if (dom.couponInput) {
            dom.couponInput.value = code;
            if (dom.btnClearInput) dom.btnClearInput.style.display = 'block';
        }

        // If buttonElement provided, give visual change
        if (buttonElement) {
            const originalHTML = buttonElement.innerHTML;
            buttonElement.classList.add('copied');
            buttonElement.innerHTML = `
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>Copied!</span>
            `;

            setTimeout(() => {
                buttonElement.classList.remove('copied');
                buttonElement.innerHTML = originalHTML;
            }, 2000);
        }

        // Show Toast Notification
        showToast('Code Copied!', `Coupon code "${code}" copied to clipboard.`, 'success');
    }

    /**
     * Quick fill coupon input from suggestion chips
     */
    function quickFill(code) {
        if (dom.couponInput) {
            dom.couponInput.value = code;
            if (dom.btnClearInput) dom.btnClearInput.style.display = 'block';
            dom.couponInput.focus();
        }
        showToast('Coupon Selected', `"${code}" entered into coupon box.`, 'info');
    }

    /**
     * Quick apply coupon directly from card
     */
    function quickApply(code) {
        if (dom.couponInput) {
            dom.couponInput.value = code;
            if (dom.btnClearInput) dom.btnClearInput.style.display = 'block';
        }
        // Scroll to validator if on mobile or lower page
        const validatorEl = document.getElementById('coupon-validator');
        if (validatorEl) {
            validatorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        handleApplyCoupon();
    }

    /**
     * Main Coupon Validation & Apply Handler
     */
    function handleApplyCoupon() {
        const inputVal = dom.couponInput ? dom.couponInput.value.trim().toUpperCase() : '';

        // Validation 1: Empty Input
        if (!inputVal) {
            showFeedback(
                'error',
                'Please enter a coupon code.',
                'Type a valid promo code like SAVE10 or SAVE20 to receive a discount.'
            );
            showToast('Input Required', 'Please enter a coupon code.', 'error');
            return;
        }

        // Find coupon in data
        const found = couponsData.find(c => c.code.toUpperCase() === inputVal);

        // Validation 2: Invalid Coupon Code
        if (!found) {
            showFeedback(
                'error',
                'Invalid coupon code.',
                `The code "${escapeHtml(inputVal)}" does not exist or is not valid for this account.`
            );
            showToast('Invalid Coupon', `Code "${inputVal}" is invalid.`, 'error');
            return;
        }

        // Validation 3: Expired Coupon Code
        if (isCouponExpired(found)) {
            showFeedback(
                'warning',
                'This coupon has expired.',
                `Coupon "${found.code}" expired on ${found.expiryDate} and can no longer be redeemed.`
            );
            showToast('Coupon Expired', `Coupon "${found.code}" has expired.`, 'error');
            return;
        }

        // Validation 4: Already Applied
        if (appliedCoupon && appliedCoupon.code === found.code) {
            showFeedback(
                'success',
                `Coupon ${found.code} is already active!`,
                `${found.discount}% discount is currently applied to your order.`
            );
            return;
        }

        // Success: Apply the coupon
        appliedCoupon = found;

        // Feedback Banner
        showFeedback(
            'success',
            `✓ Coupon ${found.code} applied successfully!`,
            `${found.discount}% discount applied.`
        );

        // Update Applied Card & Calculation
        updateAppliedCard(found);

        // Toast
        const savingsAmount = (sampleSubtotal * (found.discount / 100)).toFixed(2);
        showToast(
            'Coupon Applied!',
            `✓ Coupon ${found.code} applied! You saved ₹${savingsAmount}`,
            'success'
        );
    }

    /**
     * Display Feedback Alert Banner
     */
    function showFeedback(type, title, desc) {
        if (!dom.feedbackBanner) return;

        dom.feedbackBanner.className = 'coupon-feedback-banner';
        dom.feedbackBanner.classList.add(`feedback-${type}`);

        let iconSvg = '';
        if (type === 'success') {
            iconSvg = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
            `;
        } else if (type === 'error') {
            iconSvg = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="15" y1="9" x2="9" y2="15"></line>
                    <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
            `;
        } else {
            // Warning / Expired
            iconSvg = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
            `;
        }

        if (dom.feedbackIcon) dom.feedbackIcon.innerHTML = iconSvg;
        if (dom.feedbackTitle) dom.feedbackTitle.textContent = title;
        if (dom.feedbackDesc) dom.feedbackDesc.textContent = desc;

        dom.feedbackBanner.style.display = 'flex';
    }

    /**
     * Hide Feedback Alert Banner
     */
    function hideFeedback() {
        if (dom.feedbackBanner) {
            dom.feedbackBanner.style.display = 'none';
        }
    }

    /**
     * Update the Applied Coupon Card UI
     */
    function updateAppliedCard(coupon) {
        if (!dom.appliedCard) return;

        const discountValue = (sampleSubtotal * (coupon.discount / 100));
        const finalPayable = (sampleSubtotal - discountValue);

        if (dom.appliedCodeName) dom.appliedCodeName.textContent = coupon.code;
        if (dom.appliedCodeDesc) dom.appliedCodeDesc.textContent = `${coupon.discount}% discount applied to your order.`;
        if (dom.appliedDiscountText) dom.appliedDiscountText.textContent = `${coupon.discount}% OFF`;
        if (dom.calcPercent) dom.calcPercent.textContent = `${coupon.discount}%`;
        if (dom.calcDiscount) dom.calcDiscount.textContent = `-₹${discountValue.toFixed(2)}`;
        if (dom.calcTotal) dom.calcTotal.textContent = `₹${finalPayable.toFixed(2)}`;

        dom.appliedCard.style.display = 'block';
    }

    /**
     * Remove the currently applied coupon
     */
    function removeAppliedCoupon() {
        if (!appliedCoupon) return;
        const previousCode = appliedCoupon.code;
        appliedCoupon = null;

        if (dom.appliedCard) {
            dom.appliedCard.style.display = 'none';
        }

        hideFeedback();
        showToast('Coupon Removed', `Coupon "${previousCode}" has been removed from order.`, 'info');
    }

    /**
     * Display a floating Toast notification
     */
    function showToast(title, desc, type = 'info') {
        if (!dom.toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        let iconSvg = '';
        if (type === 'success') {
            iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        } else if (type === 'error') {
            iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
        } else {
            iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
        }

        toast.innerHTML = `
            ${iconSvg}
            <div class="toast-content">
                <div class="toast-title">${escapeHtml(title)}</div>
                <div class="toast-desc">${escapeHtml(desc)}</div>
            </div>
        `;

        dom.toastContainer.appendChild(toast);

        // Auto remove after 3.5s
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3500);
    }

    /**
     * Basic HTML Escaping Helper to prevent XSS
     */
    function escapeHtml(str) {
        if (typeof str !== 'string') return str;
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Initialize on DOM Ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Public API exposed to window
    return {
        init,
        copyToClipboard,
        quickFill,
        quickApply,
        handleApplyCoupon,
        hideFeedback,
        removeAppliedCoupon,
        showToast
    };
})();