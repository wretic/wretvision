/* ============================================================
   WRETVISION — HOMEPAGE JAVASCRIPT (home.js)
   ============================================================ */

(function () {
  'use strict';

  const allReviews = typeof REVIEWS !== 'undefined' ? REVIEWS : [];

  function reviewUrl(review) {
    return review.slug
      ? 'review.html?slug=' + encodeURIComponent(review.slug)
      : 'review.html?id=' + encodeURIComponent(review.id);
  }

  function isHorror(review) {
    return (review.genres || []).some(g => g.toLowerCase().includes('horror'));
  }

  // ── Watchlist Helpers ──
  const WL_KEY = 'wv_watchlist';
  function getWatchlist() {
    try {
      return JSON.parse(localStorage.getItem(WL_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function toggleWatchlist(id) {
    let list = getWatchlist();
    if (list.includes(id)) {
      list = list.filter(item => item !== id);
    } else {
      list.push(id);
    }
    try {
      localStorage.setItem(WL_KEY, JSON.stringify(list));
    } catch (e) {}
    updateWatchlistUI();
    // If currently filtered by saved, re-render grid
    const activePill = document.querySelector('.pill.active');
    if (activePill && activePill.dataset.filter === 'saved') {
      applyFilter();
    }
  }

  function updateWatchlistUI() {
    const list = getWatchlist();
    const badge = document.getElementById('wl-badge');
    if (badge) {
      badge.textContent = list.length;
      badge.classList.toggle('hidden', list.length === 0);
    }
    // Update all card bookmark icons
    document.querySelectorAll('.card-save').forEach(btn => {
      const id = parseInt(btn.dataset.id, 10);
      const saved = list.includes(id);
      btn.classList.toggle('saved', saved);
      btn.textContent = saved ? '★' : '☆';
    });
  }

  const pageCat = window.PAGE_CATEGORY || null;

  // ── 1. Hero Spotlight ──
  function renderHero(featured) {
    if (!featured) return;

    const backdropEl = document.getElementById('hero-backdrop');
    if (backdropEl) {
      const bgUrl = featured.media?.backdrop || featured.media?.poster;
      if (bgUrl) backdropEl.style.backgroundImage = `url('${bgUrl}')`;
    }

    const kickerEl = document.getElementById('hero-kicker');
    if (kickerEl) {
      const now = new Date();
      const isPinned = (featured.pinnedUntil && new Date(featured.pinnedUntil) >= now) || (featured.featured && !featured.pinnedUntil);
      const kickerText = isPinned ? 'Featured Series' : 'Latest Review';
      const parts = [kickerText, featured.episodeEnd && `Season ${featured.season} · Episodes ${featured.episode}–${featured.episodeEnd}`, featured.year, featured.category?.toUpperCase()];
      if (isHorror(featured)) parts.push('HORROR');
      kickerEl.textContent = parts.filter(Boolean).join(' · ');
    }

    const titleEl = document.getElementById('hero-title');
    if (titleEl) {
      const hasSeason = /season\s+\d+/i.test(featured.title);
      titleEl.textContent = featured.title + (!featured.episodeEnd && !hasSeason && featured.season ? ` Season ${featured.season}` : '');
    }

    const metaEl = document.getElementById('hero-meta');
    if (metaEl) {
      metaEl.textContent = [
        featured.director && (featured.category === 'game' ? 'Developed by ' : 'Directed by ') + featured.director,
        featured.runtime,
        featured.rating,
        (featured.genres || []).slice(0, 3).join(', ')
      ].filter(Boolean).join(' · ');
    }

    const scoreEl = document.getElementById('hero-score');
    if (scoreEl) {
      scoreEl.textContent = featured.score ?? '';
      if (isHorror(featured)) scoreEl.classList.add('horror');
      else scoreEl.classList.remove('horror');
    }

    const verdictEl = document.getElementById('hero-verdict');
    if (verdictEl) verdictEl.textContent = featured.verdict || featured.excerpt || '';

    const readBtn = document.getElementById('hero-read-btn');
    if (readBtn) readBtn.href = reviewUrl(featured);

    const videoBtn = document.getElementById('hero-video-btn');
    if (videoBtn) {
      const ytUrl = featured.youtube || featured.media?.youtube;
      if (ytUrl) {
        videoBtn.href = ytUrl;
        videoBtn.hidden = false;
      } else {
        videoBtn.hidden = true;
      }
    }
  }

  const SERIES_HUBS = [
    {
      id: 'harry-potter',
      tabLabel: 'Harry Potter · S1',
      tag: '🔥 AIRING NOW',
      title: 'Harry Potter — Season 1 Tracker',
      sub: 'One review covers both episodes',
      matchSeries: 'harry potter',
      season: 1,
      episodes: [
        { ep: 1, title: 'Episode 1', date: 'Dec 25', slug: 'harry-potter-season-1-episodes-1-2-review' },
        { ep: 2, title: 'Episode 2', date: 'Dec 25', slug: 'harry-potter-season-1-episodes-1-2-review' }
      ]
    },
    {
      id: 'blade-runner-2099',
      tabLabel: 'Blade Runner 2099 · S1',
      tag: '🔥 AIRING NOW',
      title: 'Blade Runner 2099 — Season 1 Tracker',
      sub: 'Follow every episode reaction from Ep 1 to the Finale',
      matchSeries: 'blade runner 2099',
      season: 1,
      episodes: [
        { ep: 1, title: 'Hades', date: 'Nov 25', slug: 'blade-runner-2099-season-1-episode-1-review' },
        { ep: 2, title: 'Birther of Worlds', date: 'Nov 25', slug: 'blade-runner-2099-season-1-episode-2-review' },
        { ep: 3, title: 'Ho, Ho, Folks', date: 'Nov 25', slug: 'blade-runner-2099-season-1-episode-3-review' },
        { ep: 4, title: 'Memory, Hither Come', date: 'Nov 25', slug: 'blade-runner-2099-season-1-episode-4-review' },
        { ep: 5, title: 'My Lord', date: 'Nov 25', slug: 'blade-runner-2099-season-1-episode-5-review' },
        { ep: 6, title: 'Kill the Killers', date: 'Nov 25', slug: 'blade-runner-2099-season-1-episode-6-review' },
        { ep: 7, title: 'One More Kiss, Dear', date: 'Nov 25', slug: 'blade-runner-2099-season-1-episode-7-review' },
        { ep: 8, title: 'Share the Fantasy', date: 'Nov 25', slug: 'blade-runner-2099-season-1-episode-8-review' }
      ]
    },
    {
      id: 'rings-of-power',
      tabLabel: 'Rings of Power · S3',
      tag: '✓ COMPLETE',
      title: 'The Rings of Power — Season 3 Tracker',
      sub: 'All 8 weekly episode reactions from Ep 1 to the Finale',
      matchSeries: 'rings of power',
      season: 3,
      episodes: [
        { ep: 1, title: 'Marnûkh', date: 'Nov 11', slug: 'rings-of-power-season-3-episode-1-review' },
        { ep: 2, title: 'The Gift of Men', date: 'Nov 11', slug: 'rings-of-power-season-3-episode-2-review' },
        { ep: 3, title: 'The Secret Fire', date: 'Nov 11', slug: 'rings-of-power-season-3-episode-3-review' },
        { ep: 4, title: 'Gundabad', date: 'Nov 11', slug: 'rings-of-power-season-3-episode-4-review' },
        { ep: 5, title: 'Episode 5', date: 'Nov 18', slug: 'rings-of-power-season-3-episode-5-review' },
        { ep: 6, title: 'Episode 6', date: 'Nov 18', slug: 'rings-of-power-season-3-episode-6-review' },
        { ep: 7, title: 'Episode 7', date: 'Nov 25', slug: 'rings-of-power-season-3-episode-7-review' },
        { ep: 8, title: 'Season Finale', date: 'Nov 25', slug: 'rings-of-power-season-3-episode-8-review' }
      ]
    }
  ];

  let activeHubId = SERIES_HUBS[0].id;

  function updateHeroForCategory(cat) {
    let target;
    const effectiveCat = pageCat || cat;
    const now = new Date();
    const isPinned = (r) => {
      if (!r) return false;
      if (r.pinnedUntil && new Date(r.pinnedUntil) >= now) return true;
      if (r.featured && !r.pinnedUntil) return true;
      return false;
    };

    if (effectiveCat === 'all') {
      target = allReviews.find(r => isPinned(r) && r.media && (r.media.backdrop || r.media.poster)) ||
               allReviews.find(isPinned) ||
               allReviews.find(r => r.media && (r.media.backdrop || r.media.poster)) ||
               allReviews[0];
    } else if (effectiveCat === 'saved') {
      return;
    } else {
      target = allReviews.find(r => r.category === effectiveCat && isPinned(r) && r.media && (r.media.backdrop || r.media.poster)) ||
               allReviews.find(r => r.category === effectiveCat && isPinned(r)) ||
               allReviews.find(r => r.category === effectiveCat && r.media && (r.media.backdrop || r.media.poster)) ||
               allReviews.find(r => r.category === effectiveCat);
    }
    if (target) {
      renderHero(target);
    }
  }

  function renderSeriesHubContent(hub) {
    const tagEl = document.getElementById('series-hub-tag');
    const titleEl = document.getElementById('series-hub-title');
    const subEl = document.getElementById('series-hub-sub');
    const tabsEl = document.getElementById('series-hub-tabs');
    const railEl = document.getElementById('series-rail');
    if (!railEl) return;

    if (tagEl) tagEl.textContent = hub.tag;
    if (titleEl) titleEl.textContent = hub.title;
    if (subEl) subEl.textContent = hub.sub;

    if (tabsEl) {
      tabsEl.innerHTML = SERIES_HUBS.map(h => `
        <button type="button"
                class="series-hub-tab ${h.id === hub.id ? 'is-active' : ''}"
                role="tab"
                aria-selected="${h.id === hub.id ? 'true' : 'false'}"
                data-hub-id="${h.id}">
          ${h.tabLabel}
        </button>
      `).join('');

      tabsEl.querySelectorAll('.series-hub-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          const next = SERIES_HUBS.find(h => h.id === btn.dataset.hubId);
          if (!next || next.id === activeHubId) return;
          activeHubId = next.id;
          renderSeriesHubContent(next);
        });
      });
    }

    railEl.innerHTML = hub.episodes.map(item => {
      const epReview = allReviews.find(r => {
        if (r.slug && r.slug === item.slug) return true;
        const matchesSeries = (r.series && r.series.toLowerCase().includes(hub.matchSeries)) ||
                              (r.title && r.title.toLowerCase().includes(hub.matchSeries));
        if (!matchesSeries || r.season !== hub.season) return false;
        return r.episode === item.ep || (r.title && r.title.toLowerCase().includes('episode ' + item.ep));
      });

      if (epReview) {
        return `
          <a href="${reviewUrl(epReview)}${epReview.episodeEnd ? `&episode=${item.ep}` : ''}" class="series-card is-active">
            <div class="series-card-top">
              <span class="series-card-num">${epReview.episodeEnd ? `SEASON ${hub.season}` : `EPISODE ${item.ep}`}</span>
              <span class="series-card-score">${epReview.score == null ? '' : epReview.score + ' / 10'}</span>
            </div>
            <div class="series-card-name">${item.title}</div>
            <div class="series-card-meta">Read Review →</div>
          </a>
        `;
      }

      return `
        <div class="series-card is-pending">
          <div class="series-card-top">
            <span class="series-card-num">EPISODE ${item.ep}</span>
            <span class="series-card-soon">COMING SOON</span>
          </div>
          <div class="series-card-name">${item.title}</div>
          <div class="series-card-meta">Airs ${item.date}</div>
        </div>
      `;
    }).join('');
  }

  function setupSeriesHub() {
    const hubEl = document.getElementById('series-hub-section');
    const railEl = document.getElementById('series-rail');
    if (!hubEl || !railEl) return;

    if (pageCat && pageCat !== 'tv') {
      hubEl.hidden = true;
      return;
    }

    if (currentCategory && currentCategory !== 'all' && currentCategory !== 'tv') {
      hubEl.hidden = true;
      return;
    }

    const activeHub = SERIES_HUBS.find(h => h.id === activeHubId) || SERIES_HUBS[0];
    renderSeriesHubContent(activeHub);
    hubEl.hidden = false;
  }

  function setupHero() {
    updateHeroForCategory(currentCategory);
  }

  // ── 2. Top Rated Rail ──
  function setupTopRated() {
    const railEl = document.getElementById('top-rail');
    if (!railEl) return;

    const source = pageCat ? allReviews.filter(r => r.category === pageCat) : allReviews;
    const minScore = pageCat === 'game' ? 8.0 : 8.5;
    const topItems = [...source]
      .filter(r => (r.score ?? 0) >= minScore)
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, 10);

    railEl.innerHTML = topItems.map((r, i) => {
      const poster = r.media?.poster || r.media?.backdrop || '';
      const horror = isHorror(r);
      const catColor = r.category === 'movie' ? 'var(--cat-movie)' : r.category === 'tv' ? 'var(--cat-tv)' : 'var(--cat-game)';
      return `
        <a href="${reviewUrl(r)}" class="top-card">
          <div class="top-card-poster">
            <span class="top-rank">#${i + 1}</span>
            <img src="${poster}" alt="${r.title}" loading="lazy" onerror="this.style.opacity='0'">
            <span class="top-score ${horror ? 'horror' : ''}">${r.score}</span>
          </div>
          <div class="top-card-title">${r.title}</div>
          <div class="top-card-meta">${r.year} · <span style="color: ${catColor}; font-weight: 600;">${r.category.toUpperCase()}</span></div>
        </a>
      `;
    }).join('');
  }

  // ── 3. Review Card Template ──
  function bundleSeriesReviews(list) {
    const groups = new Map();
    const result = [];

    for (const r of list) {
      if (r.series && r.season != null && r.episode != null) {
        const key = `${r.series.toLowerCase()}::${r.season}`;
        if (!groups.has(key)) {
          const entry = { ...r, _episodes: [r] };
          groups.set(key, entry);
          result.push(entry);
        } else {
          groups.get(key)._episodes.push(r);
        }
      } else {
        result.push(r);
      }
    }

    return result.map(item => {
      if (!item._episodes) return item;
      const eps = item._episodes;
      const ep1 = eps.find(e => e.episode === 1) || eps[eps.length - 1];
      const scores = eps.map(e => e.score).filter(s => typeof s === 'number');
      const avgScore = scores.length
        ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
        : ep1.score;

      return {
        ...ep1,
        _bundleCount: eps.reduce((n, e) => n + (e.episodeEnd ?? e.episode) - e.episode + 1, 0),
        _bundleAvgScore: avgScore
      };
    });
  }

  function renderCard(r) {
    const imgUrl = r.media?.backdrop || r.media?.poster || '';
    const horror = isHorror(r);
    const categoryLabels = { movie: 'Movie', tv: 'TV', game: 'Game' };
    const saved = getWatchlist().includes(r.id);
    const isBundle = Boolean(r._bundleCount);
    const displayScore = isBundle ? r._bundleAvgScore : (r.score ?? '');
    const hasSeason = /season\s+\d+/i.test(r.title || '');
    const displayTitle = isBundle
      ? `${r.series} · Season ${r.season}`
      : `${r.title}${!hasSeason && r.season ? ` Season ${r.season}` : ''}`;
    const footerLabel = isBundle
      ? `View Season (${r._bundleCount} ${r._bundleCount === 1 ? 'Episode' : 'Episodes'}) →`
      : 'Read Review →';

    return `
      <div class="card cat-${r.category} ${horror ? 'is-horror' : ''}" data-id="${r.id}">
        <div class="card-art">
          <img src="${imgUrl}" alt="${displayTitle}" loading="lazy" onerror="this.style.display='none'">
          <span class="card-cat-tag">${categoryLabels[r.category] || 'Media'}</span>
          <div class="card-score ${horror ? 'horror' : ''}">${displayScore ?? ''}</div>
          <button class="card-save ${saved ? 'saved' : ''}" data-id="${r.id}" title="Save to Watchlist">${saved ? '★' : '☆'}</button>
        </div>
        <div class="card-body">
          <div class="card-kicker">${(r.genres || []).slice(0, 3).join(' · ')}</div>
          <h3 class="card-title">${displayTitle}</h3>
          <div class="card-meta">${[r.year, r.director, r.runtime].filter(Boolean).join(' · ')}</div>
          <p class="card-excerpt">${r.excerpt || r.verdict || ''}</p>
          <div class="card-footer">
            <span>${footerLabel}</span>
          </div>
        </div>
      </div>
    `;
  }

  // ── 4. Filtering & Pagination ──
  const PAGE_SIZE = 18;
  let visibleCount = PAGE_SIZE;
  const initialParams = new URLSearchParams(window.location.search);
  const initialCat = initialParams.get('cat') || initialParams.get('category');
  let currentCategory = pageCat || (['movie', 'tv', 'game', 'saved'].includes(initialCat) ? initialCat : 'all');
  let isSavedOnly = currentCategory === 'saved';
  let currentGenre = '';

  function applyFilter(resetPagination = true) {
    const gridEl = document.getElementById('review-grid');
    const paginationEl = document.getElementById('pagination-wrap');
    if (!gridEl) return;

    if (resetPagination) {
      visibleCount = PAGE_SIZE;
    }

    const savedIds = getWatchlist();
    const filtered = allReviews.filter(r => {
      if (pageCat && r.category !== pageCat) return false;

      const matchCat =
        pageCat ||
        currentCategory === 'all' ||
        r.category === currentCategory ||
        (currentCategory === 'saved' && savedIds.includes(r.id));

      if (isSavedOnly && !savedIds.includes(r.id)) return false;

      const matchGenre = !currentGenre || (r.genres || []).some(g => g.toLowerCase() === currentGenre.toLowerCase());
      return matchCat && matchGenre;
    });

    const bundled = bundleSeriesReviews(filtered);

    if (bundled.length === 0) {
      gridEl.innerHTML = `<div class="search-empty" style="grid-column: 1 / -1;">No reviews found for this selection.</div>`;
      if (paginationEl) paginationEl.innerHTML = '';
    } else {
      const slice = bundled.slice(0, visibleCount);
      gridEl.innerHTML = slice.map(renderCard).join('');

      if (paginationEl) {
        if (visibleCount < bundled.length) {
          const remaining = bundled.length - visibleCount;
          paginationEl.innerHTML = `
            <div class="pagination-count">Showing ${slice.length} of ${bundled.length} reviews</div>
            <button id="btn-load-more" class="btn-load-more">Load More Reviews (${Math.min(remaining, PAGE_SIZE)} more) ↓</button>
          `;
          document.getElementById('btn-load-more')?.addEventListener('click', () => {
            visibleCount += PAGE_SIZE;
            applyFilter(false);
          });
        } else {
          paginationEl.innerHTML = `
            <div class="pagination-end">Showing all ${bundled.length} reviews · You've reached the end of the archive.</div>
          `;
        }
      }
    }

    updateWatchlistUI();
  }

  function setupFilters() {
    const pills = document.querySelectorAll('.pill');
    pills.forEach(pill => {
      if (pill.dataset.filter === currentCategory || (pill.dataset.genre && pill.dataset.genre.toLowerCase() === currentGenre.toLowerCase())) {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      }
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        if (pill.dataset.genre !== undefined) {
          currentGenre = pill.dataset.genre;
          isSavedOnly = false;
          const genreSelect = document.getElementById('genre-select');
          if (genreSelect) genreSelect.value = currentGenre;
        } else if (pill.dataset.filter === 'saved') {
          isSavedOnly = true;
          currentGenre = '';
        } else {
          currentCategory = pill.dataset.filter || (pageCat || 'all');
          currentGenre = '';
          isSavedOnly = false;
          const genreSelect = document.getElementById('genre-select');
          if (genreSelect) genreSelect.value = '';
          updateHeroForCategory(currentCategory);
          setupSeriesHub();
        }
        applyFilter();
      });
    });

    const genreSelect = document.getElementById('genre-select');
    if (genreSelect) {
      const source = pageCat ? allReviews.filter(r => r.category === pageCat) : allReviews;
      const allGenres = [...new Set(source.flatMap(r => r.genres || []))].sort();
      genreSelect.innerHTML = '<option value="">All Genres</option>' +
        allGenres.map(g => `<option value="${g}">${g}</option>`).join('');

      genreSelect.addEventListener('change', () => {
        currentGenre = genreSelect.value;
        pills.forEach(p => {
          if (p.dataset.genre) {
            p.classList.toggle('active', p.dataset.genre.toLowerCase() === currentGenre.toLowerCase());
          } else if (p.dataset.filter === 'all' && !currentGenre) {
            p.classList.add('active');
          } else {
            p.classList.remove('active');
          }
        });
        applyFilter();
      });
    }

    // Grid card click routing & bookmark clicks
    const gridEl = document.getElementById('review-grid');
    if (gridEl) {
      gridEl.addEventListener('click', e => {
        const saveBtn = e.target.closest('.card-save');
        if (saveBtn) {
          e.preventDefault();
          e.stopPropagation();
          toggleWatchlist(parseInt(saveBtn.dataset.id, 10));
          return;
        }

        const card = e.target.closest('.card');
        if (card) {
          const id = parseInt(card.dataset.id, 10);
          const review = allReviews.find(r => r.id === id);
          if (review) {
            window.location.href = reviewUrl(review);
          }
        }
      });
    }
  }

  // ── 5. Search Modal ──
  function setupSearch() {
    const modal = document.getElementById('search-modal');
    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');
    const trigger = document.getElementById('search-trigger');

    if (!modal || !input || !results) return;

    function openSearch() {
      modal.classList.add('open');
      input.value = '';
      input.focus();
      renderResults('');
    }

    function closeSearch() {
      modal.classList.remove('open');
    }

    if (trigger) trigger.addEventListener('click', openSearch);

    modal.addEventListener('click', e => {
      if (e.target === modal) closeSearch();
    });

    window.addEventListener('keydown', e => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeSearch();
      }
    });

    input.addEventListener('input', () => {
      renderResults(input.value.trim().toLowerCase());
    });

    function renderResults(query) {
      if (!query) {
        results.innerHTML = `<div class="search-empty">Type title or genre to search ${allReviews.length} reviews...</div>`;
        return;
      }
      const matches = allReviews.filter(r =>
        r.title.toLowerCase().includes(query) ||
        (r.director && r.director.toLowerCase().includes(query)) ||
        (r.genres || []).some(g => g.toLowerCase().includes(query))
      ).slice(0, 8);

      if (matches.length === 0) {
        results.innerHTML = `<div class="search-empty">No results found for "${query}".</div>`;
        return;
      }

      results.innerHTML = matches.map(r => `
        <a href="${reviewUrl(r)}" class="search-item">
          <img class="search-thumb" src="${r.media?.poster || r.media?.backdrop || ''}" alt="">
          <div style="flex: 1;">
            <div style="font-weight: 600; color: var(--text);">${r.title} (${r.year || ''})</div>
            <div style="font-size: .82rem; color: var(--muted);">${r.category.toUpperCase()} · ${(r.genres || []).slice(0, 2).join(', ')}</div>
          </div>
          <div style="font-weight: 700; color: var(--accent);">${r.score == null ? '' : r.score + ' / 10'}</div>
        </a>
      `).join('');
    }
  }

  // ── Watchlist Header Trigger ──
  function setupWatchlistTrigger() {
    const wlTrigger = document.getElementById('wl-trigger');
    if (!wlTrigger) return;
    wlTrigger.addEventListener('click', () => {
      const savedPill = document.querySelector('.pill[data-filter="saved"]');
      if (savedPill) {
        savedPill.click();
        document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // ── Initialization ──
  setupHero();
  setupSeriesHub();
  setupTopRated();
  setupFilters();
  setupSearch();
  setupWatchlistTrigger();
  applyFilter();
  updateWatchlistUI();

})();
