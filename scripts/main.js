(function() {
  "use strict";

  window.addEventListener('load', () => {
    on_page_load()
  });

  /**
   * Function gets called when page is loaded.
   */
  function on_page_load() {
    // Initialize On-scroll Animations
    AOS.init({
      anchorPlacement: 'top-left',
      duration: 600,
      easing: "ease-in-out",
      once: true,
      mirror: false,
      disable: 'mobile'
    });
  }

  /**
   * Navbar effects and scrolltop buttons upon scrolling
   */
  const navbar = document.getElementById('header-nav')
  var body = document.getElementsByTagName("body")[0]
  const scrollTop = document.getElementById('scrolltop')
  window.onscroll = () => {
    if (window.scrollY > 0) {
      navbar.classList.add('fixed-top', 'shadow-sm')
      body.style.paddingTop = navbar.offsetHeight + "px"
      scrollTop.style.visibility = "visible";
      scrollTop.style.opacity = 1;
    } else {
      navbar.classList.remove('fixed-top', 'shadow-sm')
      body.style.paddingTop = "0px"
      scrollTop.style.visibility = "hidden";
      scrollTop.style.opacity = 0;
    }
  };

  /**
   * Phone menu: close it when a link is chosen. It closes without animation,
   * so the page has its final height before the browser scrolls to the section
   */
  const menu = document.getElementById('navbarSupportedContent')
  menu.addEventListener('click', event => {
    if (!event.target.closest('a') || !menu.classList.contains('show')) return
    menu.style.transition = 'none'
    menu.addEventListener('hidden.bs.collapse', () => { menu.style.transition = '' }, { once: true })
    bootstrap.Collapse.getInstance(menu).hide()
    window.onscroll()
  })

  /**
   * Masonry Grid
   */
  var elem = document.querySelector('.grid');
  if(elem) {
    imagesLoaded(elem, function() {
      new Masonry(elem, {
        itemSelector: '.grid-item',
        percentPosition: true,
        horizontalOrder: true
      });
    })
  }

  /**
   * Big Picture Popup for images and videos
   */
   document.querySelectorAll("[data-bigpicture]").forEach((function(e) {
     e.addEventListener("click", (function(t){
       t.preventDefault();
       const data =JSON.parse(e.dataset.bigpicture)
       BigPicture({
        el: t.target,
        ...data
      })
     })
    )
  }))

  /**
   * Big Picture Popup for Photo Gallary
   */
   document.querySelectorAll(".bp-gallery a").forEach((function(e) {
    var caption = e.querySelector('figcaption')
    var img = e.querySelector('img')
    // set the link present on the item to the caption in full view
    img.dataset.caption = '<a class="link-light" target="_blank" href="' + e.href + '">' + caption.innerHTML + '</a>';
    window.console.log(caption, img)
     e.addEventListener("click", (function(t){
       t.preventDefault();
       BigPicture({
        el: t.target,
        gallery: '.bp-gallery',
      })
     })
    )
  }))

  /**
   * Years of experience: full years since the start month (YYYY-MM)
   */
  document.querySelectorAll('[data-years-since]').forEach(el => {
    const [year, month] = el.dataset.yearsSince.split('-').map(Number)
    const now = new Date()
    const months = (now.getFullYear() - year) * 12 + now.getMonth() + 1 - month
    el.textContent = Math.floor(months / 12)
  })

  /**
   * Services / Skills tabs: the menu links open their own tab
   */
  const titleTabs = {
    '#services': document.getElementById('services-tab'),
    '#skills': document.getElementById('skills-tab')
  }
  const openTitleTab = hash => {
    const tab = titleTabs[hash]
    if (tab) (bootstrap.Tab.getInstance(tab) || new bootstrap.Tab(tab)).show()
  }
  document.querySelectorAll('a[href="#services"], a[href="#skills"]').forEach(link => {
    link.addEventListener('click', () => openTitleTab(link.hash))
  })
  window.addEventListener('hashchange', () => openTitleTab(location.hash))
  openTitleTab(location.hash)

  // The two tabs differ in height, so the sections below move
  Object.values(titleTabs).forEach(tab => {
    tab.addEventListener('shown.bs.tab', () => AOS.refresh())
  })
})();

/**
 * Experience launchpad: a country folder grows into a panel with its projects
 */
(function() {
  "use strict";

  const root = document.documentElement
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')

  // Transform that places the panel exactly over the folder tile
  function overTile(panel, tile) {
    const from = tile.getBoundingClientRect()
    const to = panel.getBoundingClientRect()
    const x = from.left + from.width / 2 - (to.left + to.width / 2)
    const y = from.top + from.height / 2 - (to.top + to.height / 2)
    return `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height})`
  }

  function open(panel, tile) {
    // Keep the page from shifting when its scrollbar goes away
    root.style.setProperty('--lp-gap', window.innerWidth - root.clientWidth + 'px')
    root.classList.add('lp-lock')
    panel.showModal()
    panel.querySelector('.lp-scroll').scrollTop = 0
    if (calm.matches) return

    panel.animate([
      { transform: overTile(panel, tile), opacity: 0.4 },
      { opacity: 1, offset: 0.35 },
      { transform: 'none', opacity: 1 }
    ], { duration: 460, easing: 'cubic-bezier(0.2, 0.85, 0.2, 1)' })

    panel.querySelectorAll('.lp-project').forEach((project, i) => {
      project.animate([
        { transform: 'translateY(24px)', opacity: 0 },
        { transform: 'none', opacity: 1 }
      ], { duration: 380, delay: 160 + i * 90, easing: 'ease-out', fill: 'backwards' })
    })
  }

  function close(panel, tile) {
    if (!panel.open || panel.classList.contains('is-closing')) return
    const done = () => {
      panel.classList.remove('is-closing')
      panel.close()
      root.classList.remove('lp-lock')
    }
    if (calm.matches) return done()

    panel.classList.add('is-closing')
    panel.animate([
      { transform: 'none', opacity: 1 },
      { transform: overTile(panel, tile), opacity: 0 }
    ], { duration: 240, easing: 'cubic-bezier(0.4, 0, 0.8, 0.4)' }).finished.then(done, done)
  }

  document.querySelectorAll('[data-lp-open]').forEach(folder => {
    const panel = document.getElementById(folder.dataset.lpOpen)
    const tile = folder.querySelector('.lp-tile')

    folder.addEventListener('click', () => open(panel, tile))
    panel.querySelector('[data-lp-close]').addEventListener('click', () => close(panel, tile))
    panel.addEventListener('click', event => {
      // The panel has no padding, so only a backdrop click hits the dialog itself
      if (event.target === panel) close(panel, tile)
    })
    panel.addEventListener('cancel', event => {
      event.preventDefault()
      close(panel, tile)
    })
  })
})();
