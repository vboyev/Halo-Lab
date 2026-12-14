// Rotating shot wheel in the final CTA: idle spin, pointer drag, and momentum.
(() => {
    const cta = document.querySelector('.final-cta');
    const orbit = document.querySelector('.final-cta__orbit');
    const wheel = document.querySelector('.final-cta__wheel');
    const shots = [...document.querySelectorAll('.final-cta__shot')];
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const idleVelocity = reducedMotion.matches ? 0 : 360 / 200;

    const total = shots.length;

    if (!total) return;

    const angleStep = 360 / total;
    const angleOffset = 90;

    // Reference-page gaps end at the visible artwork, rather than the empty
    // leading area of the absolutely positioned orbit. Shared tablet copy spacing
    // also keeps the approved 3rem gap without resizing the wheel or cards.
    const section = cta.closest?.('.section.mod--new-discuss');
    if (section) {
      const title = section.querySelector('.new-discuss__title-wrap');
      const previous = section?.previousElementSibling;
      const authorTransition = previous?.classList.contains('author-page');
      const homeRelatedTransition = document.body?.matches('.page-home[data-mobile-layout="2026"]')
        && previous?.matches('.related-articles');
      const relatedServicesTransition = previous?.matches('.related-services:not(.related-articles)');
      const referenceTransition = authorTransition || homeRelatedTransition || relatedServicesTransition || document.body?.matches('[data-mobile-layout="2026"]')
        && (previous?.matches('.section.mod--faq-custom')
          || (document.body.classList.contains('page-home') && previous?.matches('.section.mod--success')));
      const syncLayout = () => {
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const radius = getComputedStyle(shots[0]).getPropertyValue('--y').trim();
        const radiusPx = parseFloat(radius) * (radius.endsWith('rem') ? rem : 1);
        // Tablet: shorten the copy inset while offsetting the orbit by the
        // same amount, retaining its size and upper edge. The upper-arc cards
        // crossing the title column end 3rem before it in the neutral pose.
        const tablet = innerWidth >= 768 && innerWidth <= 991;
        if (tablet && title) {
          const currentShift = (parseFloat(section.style.getPropertyValue('--final-cta-copy-shift')) || 0) * rem;
          const bounds = orbit.getBoundingClientRect();
          const titleBounds = title.getBoundingClientRect();
          const centerX = bounds.left + bounds.width / 2;
          const centerY = bounds.top + bounds.height / 2;
          const upperEdges = shots.flatMap((shot, index) => {
            const angle = (angleStep * index + angleOffset) * Math.PI / 180;
            const sin = Math.sin(angle);
            const cos = Math.cos(angle);
            if (cos < .5) return [];
            const x = centerX + radiusPx * sin;
            const halfWidth = Math.abs(cos) * shot.offsetWidth / 2 + Math.abs(sin) * shot.offsetHeight / 2;
            // Include cards grazing the title column as the idle wheel turns.
            if (x + halfWidth <= titleBounds.left - .5 * rem || x - halfWidth >= titleBounds.right + .5 * rem) return [];
            const halfHeight = Math.abs(sin) * shot.offsetWidth / 2 + Math.abs(cos) * shot.offsetHeight / 2;
            return [centerY - radiusPx * cos + halfHeight];
          });
          const artBottom = upperEdges.length ? Math.max(...upperEdges)
            : centerY - radiusPx + shots[0].offsetHeight / 2;
          const shift = currentShift + titleBounds.top - artBottom - 3 * rem;
          if (Number.isFinite(shift) && Math.abs(shift - currentShift) > .01) {
            section.style.setProperty('--final-cta-copy-shift', `${shift / rem}rem`);
          }
        } else {
          section.style.removeProperty('--final-cta-copy-shift');
        }
        if (!referenceTransition || (innerWidth >= 992 && !authorTransition && !homeRelatedTransition && !relatedServicesTransition && !document.body.matches('.page-product-development, .page-development-hub, .page-landing-redesign'))) {
          section.style.removeProperty('--final-cta-leading-space');
          return;
        }
        const orbitBounds = orbit.getBoundingClientRect();
        // Measure the topmost rotated edge in the wheel's starting pose after related links.
        const upperInset = homeRelatedTransition || relatedServicesTransition
          ? Math.max(...shots.map((shot, index) => {
              const angle = (angleStep * index + angleOffset) * Math.PI / 180;
              const cos = Math.cos(angle);
              const sin = Math.sin(angle);
              return radiusPx * cos + (Math.abs(sin) * shot.offsetWidth + Math.abs(cos) * shot.offsetHeight) / 2;
            }))
          : radiusPx + shots[0].offsetHeight / 2;
        const rawLeading = orbitBounds.top - cta.getBoundingClientRect().top
          + orbitBounds.height / 2 - upperInset;
        // Preserve the artwork gap if the upper edge extends above the CTA section.
        const startupTablet = tablet && document.body.classList.contains('page-branding-startups');
        const preserveClippedInset = authorTransition || startupTablet || document.body.matches('.page-branding, .page-product-development, .page-development-hub, .page-saas-design-redesign, .page-design-system-redesign, .page-cloud-app-development-redesign, .page-api-development-redesign, .page-landing-redesign');
        const leading = preserveClippedInset && !relatedServicesTransition ? rawLeading : Math.max(0, rawLeading);
        if (Number.isFinite(leading) && rem > 0) {
          section.style.setProperty('--final-cta-leading-space', `${leading / rem}rem`);
        }
      };
      if (typeof ResizeObserver === 'function') {
        const spacingObserver = new ResizeObserver(syncLayout);
        spacingObserver.observe(cta);
        spacingObserver.observe(orbit);
        spacingObserver.observe(shots[0]);
      }
      addEventListener('resize', syncLayout);
      document.fonts?.ready.then(syncLayout);
      syncLayout();
    }

    shots.forEach((shot, index) => {
      const angle = angleStep * index + angleOffset;

      shot.style.transform = `
          translate(-50%, -50%)
          rotate(${angle}deg)
          translateY(calc(var(--y) * -1))
        `;
    });

    let rotation = 0;
    let velocity = idleVelocity;
    let paused = false;
    let dragging = false;
    let wasPausedAtDragStart = false;
    let activePointer = null;
    let lastAngle = 0;
    let lastMoveTime = 0;
    let dragDistance = 0;
    let lastFrameTime = performance.now();
    let gifUntil = 0;
    let frameId = 0;
    // The wheel turns only while the CTA is on screen. It sits at the very bottom
    // of long pages, and an endless loop there cost CPU on every visit (QA CPU
    // trace, 2026-10-16). Without IntersectionObserver it keeps the old behaviour.
    let visible = typeof IntersectionObserver === 'undefined';

    const startLoop = () => {
      if (frameId || !visible) return;
      lastFrameTime = performance.now();
      frameId = requestAnimationFrame(animate);
    };

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const normalizeDelta = (value) => ((value + 540) % 360) - 180;

    const pointerAngle = (event) => {
      const bounds = orbit.getBoundingClientRect();
      const centerX = bounds.left + bounds.width / 2;
      const centerY = bounds.top + bounds.height / 2;
      return (Math.atan2(event.clientY - centerY, event.clientX - centerX) * 180) / Math.PI;
    };

    const stopWheel = () => {
      paused = true;
      velocity = 0;
      gifUntil = 0;
      cta.classList.remove('is-boosted');
      wheel.classList.remove('is-moving');
    };

    const resumeIdleWheel = () => {
      paused = false;
      velocity = idleVelocity;
      gifUntil = 0;
      cta.classList.remove('is-boosted');
      startLoop();
    };

    const startDrag = (event) => {
      wasPausedAtDragStart = paused;
      paused = false;
      dragging = true;
      activePointer = event.pointerId;
      lastAngle = pointerAngle(event);
      lastMoveTime = performance.now();
      dragDistance = 0;
      velocity = 0;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      cta.classList.add('is-dragging');
      wheel.classList.add('is-moving');
      startLoop();
    };

    const moveDrag = (event) => {
      if (!dragging || event.pointerId !== activePointer) return;
      const now = performance.now();
      const angle = pointerAngle(event);
      const delta = normalizeDelta(angle - lastAngle);
      const elapsed = Math.max(8, now - lastMoveTime);
      rotation += delta;
      dragDistance += Math.abs(delta);
      velocity = clamp(velocity * 0.45 + (delta / elapsed) * 1000 * 0.55, -900, 900);
      if (Math.abs(velocity) > 240) gifUntil = now + 2200;
      lastAngle = angle;
      lastMoveTime = now;
      wheel.style.transform = `rotate(${rotation}deg)`;
    };

    const endDrag = (event) => {
      if (!dragging || event.pointerId !== activePointer) return;
      dragging = false;
      activePointer = null;
      cta.classList.remove('is-dragging');
      if (dragDistance < 4) {
        if (wasPausedAtDragStart) {
          stopWheel();
        } else {
          resumeIdleWheel();
        }
      } else if (dragDistance < 12 || Math.abs(velocity) < 140) {
        if (wasPausedAtDragStart) {
          stopWheel();
        } else {
          resumeIdleWheel();
        }
      }
    };

    shots.forEach((shot) => {
      shot.addEventListener('pointermove', moveDrag);
      shot.addEventListener('pointerdown', startDrag);
      shot.addEventListener('pointerup', endDrag);
      shot.addEventListener('pointercancel', endDrag);
      shot.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          stopWheel();
        }
      });
    });

    addEventListener('pointerup', endDrag);
    addEventListener('pointercancel', endDrag);

    function animate(now) {
      frameId = 0;
      const delta = Math.min(34, now - lastFrameTime) / 1000;
      lastFrameTime = now;

      if (!dragging && !paused) {
        rotation += velocity * delta;
        const easing = 1 - Math.exp(-0.75 * delta);
        velocity += (idleVelocity - velocity) * easing;
        if (Math.abs(velocity - idleVelocity) < 0.01) velocity = idleVelocity;
        wheel.style.transform = `rotate(${rotation}deg)`;
      }

      if (Math.abs(velocity) > 240) gifUntil = Math.max(gifUntil, now + 180);
      cta.classList.toggle('is-boosted', now < gifUntil);
      wheel.classList.toggle('is-moving', dragging || (!paused && Math.abs(velocity - idleVelocity) > 8));

      // Nothing left to move (stopped, or reduced motion after a drag settles):
      // let the loop end; the next drag or resume starts it again.
      if (dragging || (!paused && velocity !== 0) || now < gifUntil) {
        frameId = requestAnimationFrame(animate);
      }
    }

    if (visible) {
      startLoop();
    } else {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          startLoop();
        } else if (frameId) {
          cancelAnimationFrame(frameId);
          frameId = 0;
        }
      }).observe(cta);
    }
  })();
