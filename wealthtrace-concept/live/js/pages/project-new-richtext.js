/* Place Webflow Rich Text components at their original Main Content markers.
 * Finsweet Rich Text performs this in Webflow CMS; static project data needs
 * the same placement after the server-rendered HTML is available. */

document.addEventListener('DOMContentLoaded', () => {
  const richText = document.querySelector('[fs-richtext-element="rich-text"][data-block="rich-main-new"]');
  if (!richText) return;

  const placedMarkers = new Set();

  richText.querySelectorAll('p').forEach((placeholder) => {
    const marker = placeholder.textContent.trim();
    if (!/^\{\{(?:dropdowns-[1-5]|numbers|review(?:-2)?|approach|slider-[1-3])\}\}$/.test(marker)) return;

    const component = richText.querySelector(`[data-project-component="${marker}"]`);
    if (component) {
      if (/^\{\{slider-[1-3]\}\}$/.test(marker) && placeholder.hasAttribute('data-project-gallery-rounded')) {
        component.classList.add('is--rounded');
      }
      placeholder.replaceWith(component);
      placedMarkers.add(marker);
    }
  });

  richText.querySelectorAll('[data-project-component]').forEach((component) => {
    if (!placedMarkers.has(component.dataset.projectComponent)) {
      component.remove();
    }
  });

  const stickyMediaQuery = window.matchMedia('(min-width: 992px)');

  function unwrapStickySections() {
    richText.querySelectorAll(':scope > .project-new__sticky-section').forEach((section) => {
      const children = [...section.children];
      section.replaceWith(...children);
    });
  }

  function wrapStickySections() {
    [...richText.children].forEach((heading) => {
      if (!heading.matches('h3')) return;

      const sectionNodes = [heading];
      let next = heading.nextElementSibling;

      while (next?.matches('p')) {
        sectionNodes.push(next);
        next = next.nextElementSibling;
      }

      if (sectionNodes.length === 1 || !next?.matches('.project-new__drops')) return;

      sectionNodes.push(next);

      // A closing paragraph after the steps (Bella) belongs to the group, so the sticky heading
      // travels down to its end instead of stopping at the last step.
      next = next.nextElementSibling;
      while (next?.matches('p')) {
        sectionNodes.push(next);
        next = next.nextElementSibling;
      }

      const section = document.createElement('section');
      section.className = 'project-new__sticky-section';
      section.style.setProperty('--project-new-sticky-row-span', sectionNodes.length - 1);
      heading.before(section);
      sectionNodes.forEach((node) => section.append(node));
    });
  }

  function syncStickySections() {
    unwrapStickySections();
    if (stickyMediaQuery.matches) wrapStickySections();
  }

  // On desktop a section heading spans the row and the paragraphs or list after it are pulled up
  // beside it by the heading's negative bottom margin, one line tall in the Webflow CSS. When the
  // heading wraps to more lines, that margin is set to its whole height, so the content starts
  // level with the first line; if that content is shorter than the heading, its last element
  // keeps the rest as bottom margin, so what follows does not ride over the heading.
  function alignWrappedHeadings() {
    richText.querySelectorAll('[data-heading-pull]').forEach((node) => {
      node.style.removeProperty('margin-bottom');
      node.removeAttribute('data-heading-pull');
    });
    if (!stickyMediaQuery.matches) return;

    richText.querySelectorAll(':scope > h2, :scope > h3').forEach((heading) => {
      const content = [];
      let next = heading.nextElementSibling;
      while (next?.matches('p, ul')) {
        content.push(next);
        next = next.nextElementSibling;
      }
      if (!content.length) return;

      const lineHeight = parseFloat(getComputedStyle(heading).lineHeight);
      const headingHeight = heading.getBoundingClientRect().height;
      if (!lineHeight || headingHeight < lineHeight * 1.5) return;

      heading.style.marginBottom = `${-headingHeight}px`;
      heading.setAttribute('data-heading-pull', '');

      const last = content[content.length - 1];
      const contentBottom = last.getBoundingClientRect().bottom;
      const headingBottom = heading.getBoundingClientRect().bottom;
      if (contentBottom < headingBottom) {
        const ownMargin = parseFloat(getComputedStyle(last).marginBottom) || 0;
        last.style.marginBottom = `${ownMargin + headingBottom - contentBottom}px`;
        last.setAttribute('data-heading-pull', '');
      }
    });
  }

  let alignFrame = 0;
  const scheduleAlign = () => {
    cancelAnimationFrame(alignFrame);
    alignFrame = requestAnimationFrame(alignWrappedHeadings);
  };

  syncStickySections();
  alignWrappedHeadings();
  document.fonts?.ready.then(scheduleAlign);
  window.addEventListener('resize', scheduleAlign);
  stickyMediaQuery.addEventListener('change', syncStickySections);
});
