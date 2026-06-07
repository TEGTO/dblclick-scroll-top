// ==UserScript==
// @name         Double-Click Top to Scroll Up/Down
// @namespace    https://github.com/TEGTO/dblclick-scroll-top
// @version      1.5
// @description  Double-click near the top to scroll to top; double-click again to return. Single-click mid-scroll to cancel and reverse.
// @author       TEGTO
// @match        *://*/*
// @grant        none
// @run-at       document-start
// @license      MIT
// @homepageURL  https://github.com/TEGTO/dblclick-scroll-top
// @supportURL   https://github.com/TEGTO/dblclick-scroll-top/issues
// @downloadURL  https://raw.githubusercontent.com/TEGTO/dblclick-scroll-top/main/dblclick-scroll-top.user.js
// @updateURL    https://raw.githubusercontent.com/TEGTO/dblclick-scroll-top/main/dblclick-scroll-top.user.js
// ==/UserScript==
(function () {
    'use strict';

    const TOP_ZONE_HEIGHT = 75;
    const AT_TOP_THRESHOLD = 5; // px — consider "at top" if within this range
    const DURATION = 800; // ms per scroll animation
    const CANCEL_DEBOUNCE = 350; // ms — swallow the 2nd click of an accidental double

    let scroller = null; // the element we scroll (remembered across the trip)
    let savedPosition = null; // resting position to return to
    let anim = null; // { from, to } of the active animation
    let rafId = null;
    let lastCancel = 0;

    function getScroll(el) { return el.scrollTop; }
    function setScroll(el, y) { el.scrollTop = y; }

    // Pick the element that's actually scrolled (handles custom containers like YouTube)
    function findScroller() {
        const se = document.scrollingElement || document.documentElement;
        if (se.scrollTop > AT_TOP_THRESHOLD) return se;
        let best = se, bestTop = se.scrollTop;
        for (const el of document.querySelectorAll('*')) {
            if (el.scrollTop > bestTop) { bestTop = el.scrollTop; best = el; }
        }
        return best;
    }

    function easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    function cancelAnimation() {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
        anim = null;
    }

    function animateScrollTo(el, targetY, onDone) {
        cancelAnimation();
        const startY = getScroll(el);
        const distance = targetY - startY;
        const startTime = performance.now();
        anim = { from: startY, to: targetY };

        function step(now) {
            const t = Math.min((now - startTime) / DURATION, 1);
            setScroll(el, startY + distance * easeInOutQuad(t));
            if (t < 1) {
                rafId = requestAnimationFrame(step);
            } else {
                rafId = null;
                anim = null;
                if (onDone) onDone();
            }
        }
        rafId = requestAnimationFrame(step);
    }

    // START: double-click in the top zone, only when nothing is animating
    function onDblClick(e) {
        if (e.clientY > TOP_ZONE_HEIGHT) return;
        if (rafId !== null) return; // animating — let the single-click handler deal with it

        const probe = findScroller();
        const currentY = getScroll(probe);

        if (currentY <= AT_TOP_THRESHOLD) {
            // At top: restore to the saved position using the remembered scroller
            if (savedPosition !== null && scroller) {
                animateScrollTo(scroller, savedPosition, () => { savedPosition = null; });
            }
        } else {
            // Not at top: remember scroller + position (saved only from a settled state), scroll up
            scroller = probe;
            savedPosition = currentY;
            animateScrollTo(scroller, 0);
        }
    }

    // CANCEL / REVERSE: a single click in the top zone, only while animating
    function onClick(e) {
        if (rafId === null || !anim) return; // not animating — ignore normal clicks
        if (e.clientY > TOP_ZONE_HEIGHT) return;
        const now = performance.now();
        if (now - lastCancel < CANCEL_DEBOUNCE) return; // ignore the 2nd click of a double
        lastCancel = now;

        const back = anim.from; // where this scroll started
        cancelAnimation();
        if (scroller) animateScrollTo(scroller, back); // head back the other way
    }

    window.addEventListener('dblclick', onDblClick, true);
    window.addEventListener('click', onClick, true);
})();
