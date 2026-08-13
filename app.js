(function () {
  "use strict";

  var sidebar = document.getElementById("sidebar");
  var scrim = document.getElementById("scrim");
  var menuToggle = document.getElementById("menuToggle");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".navlink, .subnav a"));
  var sections = Array.prototype.slice.call(document.querySelectorAll(".doc-section"));
  var searchInput = document.getElementById("searchInput");
  var searchCount = document.getElementById("searchCount");
  var noResults = document.getElementById("noResults");
  var backToTop = document.getElementById("backToTop");

  /* ---------------- Mobile sidebar ---------------- */
  function openSidebar() {
    sidebar.classList.add("open");
    scrim.classList.add("show");
    menuToggle.setAttribute("aria-expanded", "true");
  }
  function closeSidebar() {
    sidebar.classList.remove("open");
    scrim.classList.remove("show");
    menuToggle.setAttribute("aria-expanded", "false");
  }
  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      sidebar.classList.contains("open") ? closeSidebar() : openSidebar();
    });
  }
  if (scrim) scrim.addEventListener("click", closeSidebar);
  navLinks.forEach(function (a) {
    a.addEventListener("click", function () {
      if (window.innerWidth <= 980) closeSidebar();
    });
  });

  /* ---------------- Scrollspy ---------------- */
  var allTargets = Array.prototype.slice.call(
    document.querySelectorAll(".doc-section, .doc-section h2, .doc-section h3")
  );

  function setActive(id) {
    navLinks.forEach(function (a) {
      var match = a.getAttribute("data-target") === id || a.getAttribute("href") === "#" + id;
      a.classList.toggle("active", match);
      var parentItem = a.closest(".navitem");
      if (parentItem) parentItem.classList.toggle("active", match && a.classList.contains("navlink"));
    });
  }

  var currentId = null;
  function onScroll() {
    var y = window.scrollY + 90;
    var best = null;
    for (var i = 0; i < allTargets.length; i++) {
      var el = allTargets[i];
      if (el.offsetTop <= y) best = el;
    }
    if (best) {
      var id = best.id || (best.closest(".doc-section") && best.closest(".doc-section").id);
      if (id && id !== currentId) {
        currentId = id;
        setActive(id);
      }
    }
    backToTop.classList.toggle("show", window.scrollY > 480);
  }
  window.addEventListener("scroll", throttle(onScroll, 80), { passive: true });
  onScroll();

  function throttle(fn, wait) {
    var last = 0, timer = null;
    return function () {
      var now = Date.now();
      if (now - last >= wait) {
        last = now;
        fn();
      } else {
        clearTimeout(timer);
        timer = setTimeout(fn, wait);
      }
    };
  }

  backToTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------------- Search ---------------- */
  var HIT_CLASS = "search-hit";

  function clearHighlights(root) {
    var marks = root.querySelectorAll("." + HIT_CLASS);
    marks.forEach(function (m) {
      var parent = m.parentNode;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parent.normalize();
    });
  }

  function highlightIn(el, term) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue.toLowerCase().indexOf(term) !== -1) nodes.push(n);
    }
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      var lower = text.toLowerCase();
      var frag = document.createDocumentFragment();
      var idx = 0, pos;
      while ((pos = lower.indexOf(term, idx)) !== -1) {
        if (pos > idx) frag.appendChild(document.createTextNode(text.slice(idx, pos)));
        var mark = document.createElement("mark");
        mark.className = HIT_CLASS;
        mark.textContent = text.slice(pos, pos + term.length);
        frag.appendChild(mark);
        idx = pos + term.length;
      }
      if (idx < text.length) frag.appendChild(document.createTextNode(text.slice(idx)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  var searchDebounce = null;
  searchInput.addEventListener("input", function () {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(runSearch, 120);
  });

  function runSearch() {
    var term = searchInput.value.trim().toLowerCase();
    var visibleCount = 0;

    sections.forEach(function (sec) { clearHighlights(sec); });

    if (!term) {
      sections.forEach(function (sec) { sec.style.display = ""; });
      navLinks.forEach(function (a) { a.parentElement.style.display = ""; });
      searchCount.textContent = "";
      noResults.style.display = "none";
      return;
    }

    sections.forEach(function (sec) {
      var text = sec.textContent.toLowerCase();
      var matches = text.indexOf(term) !== -1;
      sec.style.display = matches ? "" : "none";
      if (matches) {
        visibleCount++;
        highlightIn(sec.querySelector(".section-body"), term);
      }
    });

    navLinks.forEach(function (a) {
      var id = a.getAttribute("data-target") || (a.getAttribute("href") || "").replace("#", "");
      var target = document.getElementById(id);
      var parentSection = target ? target.closest(".doc-section") : null;
      var show = parentSection ? parentSection.style.display !== "none" : true;
      var li = a.closest("li");
      if (li) li.style.display = show ? "" : "none";
    });

    searchCount.textContent = visibleCount + (visibleCount === 1 ? " section" : " sections") + " match";
    noResults.style.display = visibleCount === 0 ? "block" : "none";
  }

  /* keyboard shortcut: "/" focuses search */
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput.focus();
    }
    if (e.key === "Escape" && document.activeElement === searchInput) {
      searchInput.value = "";
      runSearch();
      searchInput.blur();
    }
  });
})();
