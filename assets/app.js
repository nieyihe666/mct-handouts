/* ==========================================================================
   MCT Handouts Interactive Shell (Navbar, Sidebar, TOC, Search, Q&A, Theme)
   ========================================================================== */
(function () {
  const savedTheme = localStorage.getItem("mct-handouts-theme");
  if (savedTheme === "dark" || (!savedTheme && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.documentElement.classList.add("dark");
  }

  const isLecture = window.location.pathname.replace(/\\/g, "/").includes("/lectures/");
  const ROOT = isLecture ? ".." : ".";
  const currentFile = window.location.pathname.replace(/\\/g, "/").split("/").pop() || "index.html";
  const currentId = isLecture ? currentFile.replace(".html", "") : "home";

  function resolveHref(href) {
    return ROOT + "/" + href;
  }

  function flattenLectures() {
    const out = [];
    (window.MCT_COURSE?.groups || []).forEach(g => {
      g.items.forEach(item => out.push(item));
    });
    return out;
  }

  function mountNavbar() {
    const nav = document.createElement("header");
    nav.className = "VPNav";
    const isDark = document.documentElement.classList.contains("dark");
    nav.innerHTML = `
      <div class="VPNav-inner">
        <div class="VPNav-left">
          ${isLecture ? `<button class="VPNav-menu-btn" id="vpMenuBtn" aria-label="打开目录">☰ 目录</button>` : ""}
          <a class="VPNav-brand" href="${resolveHref("index.html")}">
            <span class="VPNav-brand-dot"></span>
            <span>现代控制理论讲义</span>
          </a>
          <button class="VPNav-search-btn" id="vpSearchTrigger" type="button">
            <span>🔍 搜索定理/公式/习题</span>
            <kbd>Ctrl K</kbd>
          </button>
        </div>
        <div class="VPNav-right">
          <nav class="VPNav-links">
            <a href="${resolveHref("index.html")}" class="${currentId === "home" ? "active" : ""}">首页</a>
            <a href="${resolveHref("lectures/01.html")}" class="${isLecture && currentId !== "exam-prep" && currentId !== "homework" ? "active" : ""}">讲义</a>
            <a href="${resolveHref("lectures/homework.html")}" class="${currentId === "homework" ? "active" : ""}">作业与好题</a>
            <a href="${resolveHref("lectures/exam-prep.html")}" class="${currentId === "exam-prep" ? "active" : ""}">期末大纲冲刺</a>
          </nav>
          <button class="VPSwitch" id="vpThemeSwitch" type="button" title="切换浅色/深色模式" aria-label="切换主题">
            <span class="VPSwitch-thumb" id="vpThemeThumb">${isDark ? "🌙" : "☀"}</span>
          </button>
        </div>
      </div>
    `;
    document.body.prepend(nav);

    const themeBtn = document.getElementById("vpThemeSwitch");
    const themeThumb = document.getElementById("vpThemeThumb");
    themeBtn.addEventListener("click", () => {
      const dark = document.documentElement.classList.toggle("dark");
      localStorage.setItem("mct-handouts-theme", dark ? "dark" : "light");
      themeThumb.textContent = dark ? "🌙" : "☀";
      window.dispatchEvent(new CustomEvent("themechange", { detail: { dark } }));
    });
  }

  function mountDocChrome() {
    if (!isLecture) return;
    const layout = document.querySelector(".VPDocLayout");
    const main = document.querySelector(".VPDocMain");
    const doc = document.querySelector(".vp-doc");
    if (!layout || !main || !doc) return;

    const backdrop = document.createElement("div");
    backdrop.className = "VPSidebar-backdrop";
    backdrop.id = "vpBackdrop";

    const sidebar = document.createElement("aside");
    sidebar.className = "VPSidebar";
    sidebar.id = "vpSidebar";
    let sbHtml = "";
    (window.MCT_COURSE?.groups || []).forEach(g => {
      sbHtml += `<div class="VPSidebar-group"><div class="VPSidebar-group-title">${g.shortName || g.name}</div><ul class="VPSidebar-list">`;
      g.items.forEach(item => {
        const active = item.id === currentId ? "active" : "";
        sbHtml += `<li><a class="VPSidebar-link ${active}" href="${resolveHref(item.href)}">${item.shortTitle}</a></li>`;
      });
      sbHtml += `</ul></div>`;
    });
    sidebar.innerHTML = sbHtml;
    layout.prepend(sidebar);
    layout.prepend(backdrop);

    const menuBtn = document.getElementById("vpMenuBtn");
    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        backdrop.classList.toggle("open");
      });
      backdrop.addEventListener("click", () => {
        sidebar.classList.remove("open");
        backdrop.classList.remove("open");
      });
    }

    const headings = Array.from(doc.querySelectorAll("h2, h3"));
    headings.forEach((h, i) => {
      if (!h.id) h.id = "sec-" + (i + 1);
    });
    if (window.location.hash && window.location.hash.length > 1) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) setTimeout(() => target.scrollIntoView({ behavior: "auto", block: "start" }), 60);
    }

    const container = document.querySelector(".VPDocContainer");
    if (container && headings.length > 0) {
      const aside = document.createElement("aside");
      aside.className = "VPAside";
      const listItems = headings.map(h => {
        const isSupp = Boolean(h.querySelector(".supp-badge") || h.closest(".supp-block"));
        const isMastery = Boolean(h.querySelector(".mastery-badge"));
        const clone = h.cloneNode(true);
        clone.querySelectorAll(".src, .supp-badge, .mastery-badge").forEach(el => el.remove());
        const text = clone.textContent.trim();
        const plainTitle = text.replace(/\$/g, "").replace(/\\/g, "") + (isMastery ? " [必考·掌握]" : isSupp ? " [了解·非重点]" : "");
        const level = h.tagName === "H3" ? "level-3" : "level-2";
        const tag = isMastery
          ? `<span class="mastery-toc-tag">掌握</span>`
          : (isSupp ? `<span class="supp-toc-tag">了解</span>` : "");
        return `<li><a class="VPAside-link ${level}" href="#${h.id}" title="${plainTitle}">${text}${tag}</a></li>`;
      }).join("");
      aside.innerHTML = `<div class="VPAside-sticky"><div class="VPAside-title">本页目录</div><ul class="VPAside-list">${listItems}</ul></div>`;
      container.appendChild(aside);

      const localNav = document.createElement("div");
      localNav.className = "VPLocalNav";
      localNav.innerHTML = `
        <button class="VPLocalNav-btn" id="vpTocBtn" type="button">本页目录 ▸</button>
        <div class="VPLocalNav-dropdown" id="vpTocDrop"><ul class="VPAside-list">${listItems}</ul></div>
      `;
      layout.parentNode.insertBefore(localNav, layout);
      const typesetToc = () => {
        if (window.MathJax && window.MathJax.typesetPromise) {
          window.MathJax.typesetPromise([aside, localNav]).catch(() => {});
        }
      };
      if (window.MathJax && window.MathJax.startup && window.MathJax.startup.promise) {
        window.MathJax.startup.promise.then(typesetToc);
      } else {
        window.addEventListener("load", typesetToc, { once: true });
      }
      const tocBtn = document.getElementById("vpTocBtn");
      const tocDrop = document.getElementById("vpTocDrop");
      tocBtn.addEventListener("click", () => {
        const open = tocDrop.classList.toggle("open");
        tocBtn.textContent = open ? "本页目录 ▾" : "本页目录 ▸";
      });
      tocDrop.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
        tocDrop.classList.remove("open");
        tocBtn.textContent = "本页目录 ▸";
      }));

      const tocLinks = Array.from(aside.querySelectorAll(".VPAside-link"));
      function updateActiveToc() {
        let activeIdx = 0;
        const offset = 110;
        for (let i = 0; i < headings.length; i++) {
          if (headings[i].getBoundingClientRect().top <= offset) activeIdx = i;
        }
        tocLinks.forEach((a, idx) => a.classList.toggle("active", idx === activeIdx));
      }
      window.addEventListener("scroll", updateActiveToc, { passive: true });
      updateActiveToc();
    }

    const flat = flattenLectures();
    const idx = flat.findIndex(x => x.id === currentId);
    const prev = idx > 0 ? flat[idx - 1] : null;
    const next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null;
    const footer = document.createElement("footer");
    footer.className = "VPDocFooter";
    footer.innerHTML = `
      <div class="VPDocFooter-meta">
        <span>南京大学工程管理学院 · 自动控制原理 II / 现代控制理论（李华雄）</span>
        <span>打印本页自动隐藏交互控件，适配 A4 考前复习</span>
      </div>
      <div class="VPDocFooter-pager">
        <div>${prev ? `<a class="VPPager-link prev" href="${resolveHref(prev.href)}"><span class="VPPager-desc">上一章</span><span class="VPPager-title">${prev.shortTitle}</span></a>` : ""}</div>
        <div>${next ? `<a class="VPPager-link next" href="${resolveHref(next.href)}"><span class="VPPager-desc">下一章</span><span class="VPPager-title">${next.shortTitle}</span></a>` : ""}</div>
      </div>
    `;
    doc.appendChild(footer);
  }

  function initQACards() {
    const qaCards = Array.from(document.querySelectorAll(".qa"));
    qaCards.forEach(card => {
      if (!card.querySelector(".qa-reveal-bar")) {
        const bar = document.createElement("div");
        bar.className = "qa-reveal-bar";
        bar.innerHTML = `<button class="qa-reveal" type="button">先自己推导一下，再点开详细解答</button>`;
        card.appendChild(bar);
        bar.querySelector(".qa-reveal").addEventListener("click", () => {
          card.classList.remove("hidden");
          syncToggleAllButton();
        });
      }
    });

    const toggleAllBtn = document.getElementById("toggleAllQA");
    function syncToggleAllButton() {
      if (!toggleAllBtn) return;
      const anyHidden = qaCards.some(c => c.classList.contains("hidden"));
      toggleAllBtn.textContent = anyHidden ? "展开全部答案" : "收起全部答案";
    }
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        const anyHidden = qaCards.some(c => c.classList.contains("hidden"));
        qaCards.forEach(c => c.classList.toggle("hidden", !anyHidden));
        syncToggleAllButton();
      });
      syncToggleAllButton();
    }
  }

  function initSearchModal() {
    const modal = document.createElement("div");
    modal.className = "VPSearchModal";
    modal.id = "vpSearchModal";
    modal.innerHTML = `
      <div class="VPSearchBox" role="dialog" aria-modal="true" aria-label="搜索讲义">
        <div class="VPSearchInputWrap">
          <span>🔍</span>
          <input class="VPSearchInput" id="vpSearchInput" type="text" placeholder="搜索知识点、公式、习题（如 状态转移矩阵、能控标准形、约当、李雅普诺夫、变量梯度、极点配置、降维观测器、变分法）..." autocomplete="off">
          <button class="btn" id="vpSearchClose" type="button" style="padding:3px 9px;font-size:12px;">ESC</button>
        </div>
        <div class="VPSearchResults" id="vpSearchResults"></div>
        <div class="VPSearchFoot">
          <span>支持中英文术语、题号与考试大纲关键词检索</span>
          <span>Ctrl K 打开 · ESC 关闭</span>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const input = document.getElementById("vpSearchInput");
    const results = document.getElementById("vpSearchResults");
    const trigger = document.getElementById("vpSearchTrigger");
    const closeBtn = document.getElementById("vpSearchClose");

    function openModal() {
      modal.classList.add("open");
      input.focus();
      renderResults(input.value);
    }
    function closeModal() {
      modal.classList.remove("open");
    }

    if (trigger) trigger.addEventListener("click", openModal);
    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        modal.classList.contains("open") ? closeModal() : openModal();
      } else if (e.key === "Escape" && modal.classList.contains("open")) {
        closeModal();
      }
    });

    function renderResults(q) {
      const query = (q || "").trim().toLowerCase();
      const index = window.MCT_SEARCH_INDEX || [];
      if (!query) {
        const quick = flattenLectures().slice(0, 7);
        results.innerHTML = quick.map(it => `
          <a class="VPSearchItem" href="${resolveHref(it.href)}">
            <div class="VPSearchItem-lec">${it.meta}</div>
            <div class="VPSearchItem-title">${it.title}</div>
            <div class="VPSearchItem-snip">${it.summary}</div>
          </a>
        `).join("");
        return;
      }
      const terms = query.split(/\s+/).filter(Boolean);
      const matches = index.filter(entry => {
        const hay = (entry.lecture + " " + entry.title + " " + entry.text + " " + (entry.keywords || "")).toLowerCase();
        return terms.every(t => hay.includes(t));
      }).slice(0, 22);

      if (matches.length === 0) {
        results.innerHTML = `<div class="VPSearchEmpty">未找到匹配 “${q}” 的内容，试试换个关键词（如：约当、拉氏反变换、能控、对偶、结构分解、克拉索夫斯基、变量梯度、极点配置、解耦、观测器、变分法、哈密顿）。</div>`;
        return;
      }
      results.innerHTML = matches.map(m => `
        <a class="VPSearchItem" href="${resolveHref(m.href)}">
          <div class="VPSearchItem-lec">${m.lecture}</div>
          <div class="VPSearchItem-title">${m.title}</div>
          <div class="VPSearchItem-snip">${m.text}</div>
        </a>
      `).join("");
    }
    input.addEventListener("input", () => renderResults(input.value));
  }

  function initLightbox() {
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.innerHTML = `<img alt="放大预览"><div class="lightbox-cap"></div>`;
    document.body.appendChild(lb);
    const lbImg = lb.querySelector("img");
    const lbCap = lb.querySelector(".lightbox-cap");
    lb.addEventListener("click", () => lb.classList.remove("open"));
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && lb.classList.contains("open")) lb.classList.remove("open");
    });
    document.querySelectorAll(".fig img").forEach(img => {
      img.addEventListener("click", () => {
        lbImg.src = img.src;
        const fig = img.closest("figure");
        const cap = fig ? fig.querySelector("figcaption") : null;
        lbCap.textContent = cap ? cap.textContent.trim() : (img.alt || "");
        lb.classList.add("open");
      });
    });
  }

  function mountHomeGrid() {
    const root = document.getElementById("homeFeatureGroups");
    if (!root || !window.MCT_COURSE) return;
    let html = "";
    window.MCT_COURSE.groups.forEach(group => {
      html += `<div class="VPFeatures-group-label">${group.name}</div><div class="VPFeatures-grid">`;
      group.items.forEach(item => {
        const extra = item.isExam ? "exam-card" : "";
        const demoBadge = item.demos > 0 ? `<span>🎛 ${item.demos} 交互实验</span>` : (item.isExam ? "<span>📝 必刷题库</span>" : "<span>📘 零基础前置</span>");
        html += `
          <a class="VPFeature-card ${extra}" href="${item.href}">
            <h3 class="VPFeature-title">${item.shortTitle}</h3>
            <p class="VPFeature-details">${item.summary}</p>
            <div class="VPFeature-meta">
              <span>${item.meta}</span>
              ${demoBadge}
            </div>
          </a>
        `;
      });
      html += `</div>`;
    });
    root.innerHTML = html;
  }

  function initSupplementaryBlocks() {
    const blocks = Array.from(document.querySelectorAll(".supp-block"));
    if (blocks.length === 0) return;

    const STORAGE_KEY = "mct-handouts-hide-supp";
    const defaultCollapsed = localStorage.getItem(STORAGE_KEY) === "1";

    blocks.forEach(block => {
      if (block.querySelector(":scope > .supp-banner")) return;
      const title = block.getAttribute("data-title") || "了解 · 非大纲掌握内容";
      const src = block.getAttribute("data-src") || "";
      const pillText = block.getAttribute("data-pill") || "📌 大纲要求：了解（非重点掌握）";

      const body = document.createElement("div");
      body.className = "supp-body";
      while (block.firstChild) {
        body.appendChild(block.firstChild);
      }

      const banner = document.createElement("div");
      banner.className = "supp-banner";
      banner.setAttribute("role", "button");
      banner.setAttribute("tabindex", "0");
      banner.innerHTML = `
        <div class="supp-banner-left">
          <span class="supp-pill">${pillText}</span>
          <span class="supp-banner-title">${title}</span>
          ${src ? `<span class="supp-banner-src">${src}</span>` : ""}
        </div>
        <button class="supp-toggle-btn" type="button"></button>
      `;

      block.appendChild(banner);
      block.appendChild(body);

      const toggleBtn = banner.querySelector(".supp-toggle-btn");
      function syncBlockBtn() {
        const collapsed = block.classList.contains("collapsed");
        toggleBtn.textContent = collapsed ? "展开了解 ▾" : "收起 ▴";
        banner.setAttribute("aria-expanded", String(!collapsed));
      }

      if (defaultCollapsed) block.classList.add("collapsed");
      syncBlockBtn();

      function toggleOne(e) {
        if (e) e.stopPropagation();
        block.classList.toggle("collapsed");
        syncBlockBtn();
        syncGlobalBtn();
      }
      banner.addEventListener("click", toggleOne);
      banner.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleOne(e);
        }
      });
    });

    const ctrl = document.querySelector(".ctrl");
    let globalBtn = null;
    if (ctrl) {
      globalBtn = document.createElement("button");
      globalBtn.type = "button";
      globalBtn.id = "toggleAllSupp";
      globalBtn.className = "btn supp-mode-btn";
      const legend = ctrl.querySelector(".ctrl-legend");
      if (legend) ctrl.insertBefore(globalBtn, legend);
      else ctrl.appendChild(globalBtn);
    }

    function syncGlobalBtn() {
      if (!globalBtn) return;
      const allCollapsed = blocks.every(b => b.classList.contains("collapsed"));
      globalBtn.classList.toggle("active", allCollapsed);
      globalBtn.textContent = allCollapsed
        ? `已折叠“了解/扩展”内容（${blocks.length} 处）· 点此展开`
        : `考前冲刺：折叠非掌握内容（${blocks.length} 处）`;
    }

    if (globalBtn) {
      globalBtn.addEventListener("click", () => {
        const allCollapsed = blocks.every(b => b.classList.contains("collapsed"));
        const nextCollapse = !allCollapsed;
        blocks.forEach(b => {
          b.classList.toggle("collapsed", nextCollapse);
          const btn = b.querySelector(":scope > .supp-banner .supp-toggle-btn");
          if (btn) btn.textContent = nextCollapse ? "展开了解 ▾" : "收起 ▴";
          const bn = b.querySelector(":scope > .supp-banner");
          if (bn) bn.setAttribute("aria-expanded", String(!nextCollapse));
        });
        localStorage.setItem(STORAGE_KEY, nextCollapse ? "1" : "0");
        syncGlobalBtn();
      });
      syncGlobalBtn();
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    mountNavbar();
    mountHomeGrid();
    mountDocChrome();
    initQACards();
    initSupplementaryBlocks();
    initSearchModal();
    initLightbox();
  });
})();
