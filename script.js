/* ============================================
   2026 한국 벚꽃 가이드 — 메인 스크립트
   ============================================ */

(function () {
  'use strict';

  // ──────────── 유틸리티 ────────────
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /** 날짜 문자열(YYYY-MM-DD)을 Date 객체로 변환 */
  function parseDate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  /** Date를 'M월 D일' 형식으로 */
  function formatDateKR(dateStr) {
    const d = parseDate(dateStr);
    return `${d.getMonth() + 1}월 ${d.getDate()}일`;
  }

  /** 오늘 날짜 YYYY-MM-DD */
  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // ──────────── localStorage 헬퍼 ────────────
  const STORAGE = {
    get(key, fallback = null) {
      try { return JSON.parse(localStorage.getItem(key)) || fallback; }
      catch { return fallback; }
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
    }
  };

  // ──────────── 즐겨찾기 관리 ────────────
  function getFavorites() { return STORAGE.get('cb-favorites', []); }
  function setFavorites(arr) { STORAGE.set('cb-favorites', arr); }

  function isFavorite(id) { return getFavorites().includes(id); }

  function toggleFavorite(id) {
    let favs = getFavorites();
    if (favs.includes(id)) {
      favs = favs.filter(f => f !== id);
    } else {
      favs.push(id);
    }
    setFavorites(favs);
    return favs.includes(id);
  }

  // ──────────── 개화 상태 계산 ────────────
  function getBloomStatus(bloomStart, fullBloom) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = parseDate(bloomStart);
    const full = parseDate(fullBloom);
    const endingStart = new Date(full);
    endingStart.setDate(endingStart.getDate() + 4);
    const ended = new Date(full);
    ended.setDate(ended.getDate() + 10);
    const daysToStart = Math.ceil((start - today) / 86400000);

    if (today < start) {
      return { label: `개화 전 (D-${daysToStart})`, class: 'badge-before', key: 'before' };
    } else if (today <= full) {
      return { label: '개화 중 🌸', class: 'badge-blooming', key: 'blooming' };
    } else if (today <= endingStart) {
      return { label: '만개 절정 🌸', class: 'badge-full', key: 'full' };
    } else if (today <= ended) {
      return { label: '막바지 🍃', class: 'badge-ending', key: 'ending' };
    } else {
      return { label: '시즌 종료', class: 'badge-ended', key: 'ended' };
    }
  }

  // ──────────── 네비게이션 ────────────
  const nav = $('#main-nav');
  const navToggle = $('#nav-toggle');
  const navMenu = $('#nav-menu');

  // 스크롤 시 네비 그림자
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });

  // 모바일 햄버거 토글
  navToggle.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open);
    navToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  });

  // 메뉴 클릭 시 닫기 + 활성 표시
  $$('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      $$('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // 스크롤 위치에 따른 활성 메뉴 변경
  const sections = $$('section[id], header[id]');
  const navLinks = $$('.nav-link');
  const observerNav = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id;
        navLinks.forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -60% 0px' });
  sections.forEach(s => observerNav.observe(s));

  // ──────────── 스크롤 페이드인 ────────────
  const observerFade = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  function observeNewCards() {
    $$('.fade-in:not(.visible)').forEach(el => observerFade.observe(el));
  }

  // ──────────── 오늘의 추천 렌더링 ────────────
  function renderTodayRecommend() {
    const container = $('#today-cards');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 현재 보기 좋은 지역 (개화 중 ~ 만개 후 7일)
    const recommended = bloomData.filter(b => {
      const start = parseDate(b.bloomStart);
      const full = parseDate(b.fullBloom);
      const windowEnd = new Date(full);
      windowEnd.setDate(windowEnd.getDate() + 7);
      return today >= start && today <= windowEnd;
    });

    if (recommended.length === 0) {
      // 가장 가까운 개화 지역 찾기
      const upcoming = [...bloomData].sort((a, b) =>
        Math.abs(parseDate(a.bloomStart) - today) - Math.abs(parseDate(b.bloomStart) - today)
      ).slice(0, 3);

      container.innerHTML = `
        <div class="card fade-in" style="grid-column: 1/-1; text-align:center; padding:32px;">
          <p class="card-emoji" style="font-size:2.5rem;">🌱</p>
          <p class="card-title">아직 벚꽃 시즌이 아니에요</p>
          <p class="card-desc">가장 빨리 벚꽃이 피는 곳은 <strong>${upcoming[0].title}</strong>이에요!<br>
          예상 개화일: ${formatDateKR(upcoming[0].bloomStart)}</p>
        </div>
      `;
    } else {
      container.innerHTML = recommended.map(b => {
        const status = getBloomStatus(b.bloomStart, b.fullBloom);
        return `
          <div class="card fade-in">
            <div class="card-emoji">${b.emoji}</div>
            <div class="card-region">${b.region}</div>
            <h3 class="card-title">${b.title}</h3>
            <span class="badge ${status.class}">${status.label}</span>
            <p class="card-desc">${b.description}</p>
            <p class="card-desc"><strong>추천 관람 시기:</strong> ${b.bestViewingWindow}</p>
            <div class="card-tags">
              ${b.tags.map(t => `<span class="tag">${t}</span>`).join('')}
            </div>
          </div>
        `;
      }).join('');
    }
    observeNewCards();
  }

  // ──────────── 개화시기 렌더링 ────────────
  function renderBloom(searchTerm = '', statusFilter = 'all') {
    const container = $('#bloom-cards');
    let filtered = bloomData;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(b =>
        b.title.toLowerCase().includes(q) ||
        b.region.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(b => {
        const s = getBloomStatus(b.bloomStart, b.fullBloom);
        return s.key === statusFilter;
      });
    }

    // 개화일 순 정렬
    filtered.sort((a, b) => parseDate(a.bloomStart) - parseDate(b.bloomStart));

    if (filtered.length === 0) {
      container.innerHTML = '<p class="empty-msg">검색 결과가 없습니다.</p>';
      return;
    }

    container.innerHTML = filtered.map(b => {
      const status = getBloomStatus(b.bloomStart, b.fullBloom);
      const fav = isFavorite(b.id);
      return `
        <div class="card fade-in" data-id="${b.id}">
          <div class="card-header">
            <div>
              <div class="card-emoji">${b.emoji}</div>
              <div class="card-region">${b.region}</div>
            </div>
            <button class="fav-btn ${fav ? 'active' : ''}" data-fav-id="${b.id}" title="즐겨찾기" aria-label="즐겨찾기 ${fav ? '해제' : '추가'}">⭐</button>
          </div>
          <h3 class="card-title">${b.title}</h3>
          <span class="badge ${status.class}">${status.label}</span>
          <p class="card-desc">${b.description}</p>
          <div style="font-size:0.88rem; color:var(--text-mid); margin:10px 0; line-height:1.8;">
            <div>🌱 개화 예상: <strong>${formatDateKR(b.bloomStart)}</strong></div>
            <div>🌸 만개 예상: <strong>${formatDateKR(b.fullBloom)}</strong></div>
            <div>👀 추천 관람: <strong>${b.bestViewingWindow}</strong></div>
          </div>
          <div class="card-tags">
            ${b.tags.map(t => `<span class="tag">${t}</span>`).join('')}
          </div>
          <div class="card-meta">
            <span>📌 ${b.source}</span>
            <span>🔄 ${b.updatedAt}</span>
          </div>
        </div>
      `;
    }).join('');

    bindFavButtons();
    observeNewCards();
  }

  // ──────────── 축제 렌더링 ────────────
  function renderFestivals(searchTerm = '', regionFilter = 'all') {
    const container = $('#festival-cards');
    let filtered = festivalData;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(f =>
        f.title.toLowerCase().includes(q) ||
        f.region.toLowerCase().includes(q)
      );
    }
    if (regionFilter !== 'all') {
      filtered = filtered.filter(f => f.region === regionFilter);
    }

    if (filtered.length === 0) {
      container.innerHTML = '<p class="empty-msg">검색 결과가 없습니다.</p>';
      return;
    }

    container.innerHTML = filtered.map(f => {
      const fav = isFavorite(f.id);
      return `
        <div class="card fade-in">
          <div class="card-header">
            <div class="card-region">${f.region}</div>
            <button class="fav-btn ${fav ? 'active' : ''}" data-fav-id="${f.id}" title="즐겨찾기" aria-label="즐겨찾기 ${fav ? '해제' : '추가'}">⭐</button>
          </div>
          <h3 class="card-title">🎪 ${f.title}</h3>
          <p class="card-desc">${f.description}</p>
          <div style="font-size:0.88rem; color:var(--text-mid); line-height:1.8; margin:8px 0;">
            <div>📅 <strong>${f.festivalPeriod}</strong></div>
            <div>📍 ${f.location}</div>
            <div>🕐 추천 시간: ${f.bestTime}</div>
            <div>🚗 ${f.transport}</div>
            <div>🅿️ ${f.parking}</div>
            <div>👥 혼잡도: ${f.crowdLevel}</div>
          </div>
          <div class="festival-highlights">
            ${f.highlights.map(h => `<span class="highlight-chip">${h}</span>`).join('')}
          </div>
          <div class="card-tags">
            ${f.tags.map(t => `<span class="tag tag-lavender">${t}</span>`).join('')}
          </div>
          <div class="card-meta">
            <span>📌 ${f.source}</span>
            <span>🔄 ${f.updatedAt}</span>
          </div>
        </div>
      `;
    }).join('');

    bindFavButtons();
    observeNewCards();
  }

  // 축제 지역 필터 옵션 채우기
  function populateFestivalRegionFilter() {
    const sel = $('#festival-region-filter');
    const regions = [...new Set(festivalData.map(f => f.region))];
    regions.forEach(r => {
      const opt = document.createElement('option');
      opt.value = r;
      opt.textContent = r;
      sel.appendChild(opt);
    });
  }

  // ──────────── 명소 렌더링 ────────────
  function renderSpots(searchTerm = '', categoryFilter = 'all') {
    const container = $('#spots-cards');
    let filtered = spotsData;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(s =>
        s.title.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(s => s.category === categoryFilter);
    }

    if (filtered.length === 0) {
      container.innerHTML = '<p class="empty-msg">검색 결과가 없습니다.</p>';
      return;
    }

    container.innerHTML = filtered.map(s => {
      const status = getBloomStatus(s.bloomStart, s.fullBloom);
      const fav = isFavorite(s.id);
      return `
        <div class="card fade-in">
          <div class="card-header">
            <div>
              <div class="card-region">${s.region} · ${s.category}</div>
            </div>
            <button class="fav-btn ${fav ? 'active' : ''}" data-fav-id="${s.id}" title="즐겨찾기" aria-label="즐겨찾기 ${fav ? '해제' : '추가'}">⭐</button>
          </div>
          <h3 class="card-title">📍 ${s.title}</h3>
          <span class="badge ${status.class}">${status.label}</span>
          <p class="card-desc">${s.description}</p>
          <div style="font-size:0.85rem; margin:8px 0;">
            <div>📸 <em>${s.photoTip}</em></div>
            <div style="margin-top:4px;">🎨 분위기: ${s.atmosphere} · 👥 ${s.crowdLevel}</div>
          </div>

          <div class="transport-info">
            <strong style="display:block; margin-bottom:6px;">🚌 교통 정보</strong>
            ${s.transport.subway ? `<div class="transport-row"><span class="transport-label">지하철</span><span>${s.transport.subway}</span></div>` : ''}
            <div class="transport-row"><span class="transport-label">버스</span><span>${s.transport.bus}</span></div>
            <div class="transport-row"><span class="transport-label">자차</span><span>${s.transport.car}</span></div>
            <div class="transport-row"><span class="transport-label">주차</span><span>${s.transport.parkingDifficulty}</span></div>
            <div class="transport-row"><span class="transport-label">당일치기</span><span>${s.transport.dayTrip}</span></div>
          </div>

          <div class="card-tags">
            ${s.tags.map(t => `<span class="tag tag-sky">${t}</span>`).join('')}
          </div>
          <div class="card-meta">
            <span>📌 ${s.source}</span>
            <span>🔄 ${s.updatedAt}</span>
          </div>
        </div>
      `;
    }).join('');

    bindFavButtons();
    observeNewCards();
  }

  // ──────────── 체험 렌더링 ────────────
  function renderExperiences() {
    const container = $('#experience-cards');
    container.innerHTML = experienceData.map(e => `
      <div class="card fade-in">
        <div class="exp-icon">${e.icon}</div>
        <div class="card-region">${e.region}</div>
        <h3 class="card-title">${e.title}</h3>
        <p class="card-desc">${e.description}</p>
        <p class="card-desc" style="font-size:0.85rem;"><strong>상세:</strong> ${e.details}</p>
        <div class="card-tip">💡 <strong>팁:</strong> ${e.tip}</div>
        <div class="card-tags" style="margin-top:12px;">
          ${e.tags.map(t => `<span class="tag tag-lavender">${t}</span>`).join('')}
        </div>
      </div>
    `).join('');
    observeNewCards();
  }

  // ──────────── 음식 렌더링 ────────────
  function renderFoods() {
    const container = $('#food-cards');
    container.innerHTML = foodData.map(f => `
      <div class="card fade-in">
        <div class="food-icon">${f.icon}</div>
        <h3 class="card-title">${f.title}</h3>
        <p class="card-desc">${f.description}</p>
        <div style="font-size:0.85rem; color:var(--text-mid); margin:8px 0; line-height:1.7;">
          <div>📍 <strong>어디서:</strong> ${f.where}</div>
          <div>🤝 <strong>조합:</strong> ${f.pairing}</div>
          <div>📅 <strong>시즌:</strong> ${f.season}</div>
        </div>
        <div class="card-tags">
          ${f.tags.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
      </div>
    `).join('');
    observeNewCards();
  }

  // ──────────── 여행 플래너 ────────────
  function renderPlanner(dateStr) {
    const container = $('#planner-results');
    if (!dateStr) {
      container.innerHTML = '<p class="empty-msg">여행 날짜를 선택해 주세요.</p>';
      return;
    }

    const target = parseDate(dateStr);
    const results = bloomData.map(b => {
      const start = parseDate(b.bloomStart);
      const full = parseDate(b.fullBloom);
      const windowEnd = new Date(full);
      windowEnd.setDate(windowEnd.getDate() + 7);
      const daysFromStart = Math.ceil((target - start) / 86400000);
      const daysFromFull = Math.ceil((target - full) / 86400000);

      let match, matchClass;
      if (target >= start && target <= windowEnd) {
        if (daysFromFull >= -1 && daysFromFull <= 4) {
          match = '🌸 절정 시기!';
          matchClass = 'match-perfect';
        } else {
          match = '✅ 관람 가능';
          matchClass = 'match-good';
        }
      } else if (target < start) {
        match = `아직 이름 (D-${Math.abs(daysFromStart)})`;
        matchClass = 'match-early';
      } else {
        match = '시즌 지남';
        matchClass = 'match-late';
      }

      const score = (target >= start && target <= windowEnd)
        ? (daysFromFull >= -1 && daysFromFull <= 4 ? 100 : 70)
        : (target < start ? 50 - Math.abs(daysFromStart) : 0);

      return { ...b, match, matchClass, score };
    }).sort((a, b) => b.score - a.score);

    container.innerHTML = results.map(r => `
      <div class="card fade-in">
        <div class="card-emoji">${r.emoji}</div>
        <div class="card-region">${r.region}</div>
        <h3 class="card-title">${r.title}</h3>
        <span class="planner-match ${r.matchClass}">${r.match}</span>
        <p class="card-desc">${r.description}</p>
        <div style="font-size:0.85rem; color:var(--text-mid); margin:8px 0; line-height:1.8;">
          <div>🌱 개화: ${formatDateKR(r.bloomStart)}</div>
          <div>🌸 만개: ${formatDateKR(r.fullBloom)}</div>
          <div>👀 추천: ${r.bestViewingWindow}</div>
        </div>
      </div>
    `).join('');

    observeNewCards();
  }

  // ──────────── 봄 일기 ────────────
  function getDiaryEntries() { return STORAGE.get('cb-diary', []); }
  function saveDiaryEntries(arr) { STORAGE.set('cb-diary', arr); }

  function renderDiary() {
    const container = $('#diary-entries');
    const entries = getDiaryEntries();

    if (entries.length === 0) {
      container.innerHTML = '<p class="empty-msg">아직 작성한 일기가 없습니다.<br>벚꽃과 함께한 하루를 기록해보세요! 🌸</p>';
      return;
    }

    container.innerHTML = entries.map((e, i) => `
      <div class="diary-entry fade-in">
        <div class="diary-entry-header">
          <div class="diary-entry-meta">
            📅 ${e.date || '날짜 미입력'} · 📍 ${e.region || '장소 미입력'}
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="diary-entry-mood">${e.mood}</span>
            <button class="diary-delete-btn" data-diary-idx="${i}" aria-label="삭제">삭제</button>
          </div>
        </div>
        <p class="diary-entry-text">${escapeHtml(e.text)}</p>
      </div>
    `).join('');

    // 삭제 버튼 이벤트
    $$('.diary-delete-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.diaryIdx);
        if (confirm('이 일기를 삭제할까요?')) {
          const entries = getDiaryEntries();
          entries.splice(idx, 1);
          saveDiaryEntries(entries);
          renderDiary();
        }
      });
    });

    observeNewCards();
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // 일기 저장
  $('#diary-save-btn').addEventListener('click', () => {
    const date = $('#diary-date').value;
    const region = $('#diary-region').value.trim();
    const mood = $('#diary-mood').value;
    const text = $('#diary-text').value.trim();

    if (!text) {
      alert('내용을 입력해주세요!');
      return;
    }

    const entries = getDiaryEntries();
    entries.unshift({ date, region, mood, text, created: new Date().toISOString() });
    saveDiaryEntries(entries);

    // 폼 초기화
    $('#diary-date').value = '';
    $('#diary-region').value = '';
    $('#diary-text').value = '';

    renderDiary();
    alert('일기가 저장되었습니다! 🌸');
  });

  // ──────────── 즐겨찾기 렌더링 ────────────
  function renderFavorites() {
    const container = $('#favorites-list');
    const emptyMsg = $('#favorites-empty');
    const favIds = getFavorites();

    if (favIds.length === 0) {
      container.innerHTML = '';
      emptyMsg.style.display = 'block';
      return;
    }

    emptyMsg.style.display = 'none';

    // 즐겨찾기된 항목을 모든 데이터에서 찾기
    const allItems = [
      ...bloomData.map(b => ({ ...b, type: '개화 정보', icon: b.emoji })),
      ...festivalData.map(f => ({ ...f, type: '축제', icon: '🎪' })),
      ...spotsData.map(s => ({ ...s, type: '명소', icon: '📍' })),
    ];

    const favItems = favIds.map(id => allItems.find(item => item.id === id)).filter(Boolean);

    if (favItems.length === 0) {
      container.innerHTML = '';
      emptyMsg.style.display = 'block';
      return;
    }

    container.innerHTML = favItems.map(item => `
      <div class="card fade-in">
        <div class="card-header">
          <div>
            <span class="tag tag-lavender">${item.type}</span>
            <div class="card-region" style="margin-top:4px;">${item.region}</div>
          </div>
          <button class="fav-btn active" data-fav-id="${item.id}" title="즐겨찾기 해제" aria-label="즐겨찾기 해제">⭐</button>
        </div>
        <h3 class="card-title">${item.icon} ${item.title}</h3>
        <p class="card-desc">${item.description}</p>
      </div>
    `).join('');

    bindFavButtons();
    observeNewCards();
  }

  // ──────────── 즐겨찾기 버튼 바인딩 ────────────
  function bindFavButtons() {
    $$('.fav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.favId;
        const isNowFav = toggleFavorite(id);
        btn.classList.toggle('active', isNowFav);
        btn.setAttribute('aria-label', `즐겨찾기 ${isNowFav ? '해제' : '추가'}`);
        // 즐겨찾기 섹션 새로고침
        renderFavorites();
      });
    });
  }

  // ──────────── 필터 이벤트 ────────────
  // 개화시기
  $('#bloom-search').addEventListener('input', (e) => {
    renderBloom(e.target.value, $('#bloom-status-filter').value);
  });
  $('#bloom-status-filter').addEventListener('change', (e) => {
    renderBloom($('#bloom-search').value, e.target.value);
  });

  // 축제
  $('#festival-search').addEventListener('input', (e) => {
    renderFestivals(e.target.value, $('#festival-region-filter').value);
  });
  $('#festival-region-filter').addEventListener('change', (e) => {
    renderFestivals($('#festival-search').value, e.target.value);
  });

  // 명소
  $('#spots-search').addEventListener('input', (e) => {
    renderSpots(e.target.value, $('#spots-category-filter').value);
  });
  $('#spots-category-filter').addEventListener('change', (e) => {
    renderSpots($('#spots-search').value, e.target.value);
  });

  // 플래너
  $('#planner-btn').addEventListener('click', () => {
    renderPlanner($('#planner-date').value);
  });
  $('#planner-date').addEventListener('change', () => {
    renderPlanner($('#planner-date').value);
  });

  // ──────────── 모달 ────────────
  const modalOverlay = $('#modal-overlay');
  const modalBody = $('#modal-body');

  function openModal(html) {
    modalBody.innerHTML = html;
    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  $('#modal-close').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // ──────────── 꽃잎 애니메이션 ────────────
  const petalsContainer = $('#petals-container');
  const petalsToggle = $('#petals-toggle');
  let petalsEnabled = STORAGE.get('cb-petals', true);
  let petalInterval = null;

  function createPetal() {
    const petal = document.createElement('div');
    petal.className = 'petal';
    petal.style.left = Math.random() * 100 + 'vw';
    petal.style.setProperty('--drift', (Math.random() * 200 - 100) + 'px');
    petal.style.setProperty('--spin', (Math.random() * 720 - 360) + 'deg');
    petal.style.animationDuration = (6 + Math.random() * 6) + 's';
    petal.style.animationDelay = Math.random() * 2 + 's';
    petal.style.opacity = 0.3 + Math.random() * 0.4;
    petalsContainer.appendChild(petal);

    // 애니메이션 끝나면 제거
    petal.addEventListener('animationend', () => petal.remove());
  }

  function startPetals() {
    if (petalInterval) return;
    // 성능 고려: 약 1초에 1개
    petalInterval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        createPetal();
      }
    }, 1000);
    // 초기 몇 개 생성
    for (let i = 0; i < 5; i++) setTimeout(() => createPetal(), i * 300);
  }

  function stopPetals() {
    if (petalInterval) {
      clearInterval(petalInterval);
      petalInterval = null;
    }
    petalsContainer.innerHTML = '';
  }

  function updatePetalsState() {
    if (petalsEnabled) {
      startPetals();
      petalsToggle.classList.remove('off');
      petalsToggle.setAttribute('aria-label', '꽃잎 애니메이션 끄기');
    } else {
      stopPetals();
      petalsToggle.classList.add('off');
      petalsToggle.setAttribute('aria-label', '꽃잎 애니메이션 켜기');
    }
  }

  petalsToggle.addEventListener('click', () => {
    petalsEnabled = !petalsEnabled;
    STORAGE.set('cb-petals', petalsEnabled);
    updatePetalsState();
  });

  // 탭 비활성 시 꽃잎 멈추기
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && petalInterval) {
      clearInterval(petalInterval);
      petalInterval = null;
    } else if (document.visibilityState === 'visible' && petalsEnabled) {
      startPetals();
    }
  });

  // ──────────── BGM (Web Audio) ────────────
  const bgmBtn = $('#bgm-btn');
  let audioCtx = null;
  let bgmPlaying = false;
  let bgmOsc = null;
  let bgmGain = null;
  let bgmTimeout = null;

  // 간단한 벚꽃 분위기 멜로디 (Web Audio API)
  // 외부 파일 없이 부드러운 화음으로 봄 느낌 연출
  function createBGM() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    // 부드러운 화음 패드 사운드
    const frequencies = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    const oscillators = [];
    bgmGain = audioCtx.createGain();
    bgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
    bgmGain.gain.linearRampToValueAtTime(0.06, audioCtx.currentTime + 1);
    bgmGain.connect(audioCtx.destination);

    frequencies.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      // 약간의 디튠으로 풍성한 소리
      osc.detune.setValueAtTime(Math.random() * 10 - 5, audioCtx.currentTime);

      const oscGain = audioCtx.createGain();
      oscGain.gain.setValueAtTime(0.25 - i * 0.04, audioCtx.currentTime);
      osc.connect(oscGain);
      oscGain.connect(bgmGain);
      osc.start();
      oscillators.push(osc);
    });

    bgmOsc = oscillators;

    // 화음 변경 (8초 간격)
    function changeChord() {
      if (!bgmPlaying) return;
      const chords = [
        [261.63, 329.63, 392.00, 523.25], // C major
        [293.66, 369.99, 440.00, 587.33], // D major
        [246.94, 311.13, 369.99, 493.88], // B minor-ish
        [220.00, 277.18, 329.63, 440.00], // A minor
      ];
      const chord = chords[Math.floor(Math.random() * chords.length)];
      oscillators.forEach((osc, i) => {
        if (chord[i]) {
          osc.frequency.linearRampToValueAtTime(chord[i], audioCtx.currentTime + 2);
        }
      });
      bgmTimeout = setTimeout(changeChord, 8000);
    }
    bgmTimeout = setTimeout(changeChord, 8000);
  }

  function stopBGM() {
    if (bgmOsc) {
      bgmGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
      setTimeout(() => {
        bgmOsc.forEach(o => { try { o.stop(); } catch {} });
        bgmOsc = null;
      }, 600);
    }
    if (bgmTimeout) { clearTimeout(bgmTimeout); bgmTimeout = null; }
  }

  bgmBtn.addEventListener('click', () => {
    bgmPlaying = !bgmPlaying;
    bgmBtn.classList.toggle('playing', bgmPlaying);
    bgmBtn.setAttribute('aria-label', bgmPlaying ? '배경 음악 정지' : '배경 음악 재생');

    if (bgmPlaying) {
      createBGM();
    } else {
      stopBGM();
    }
  });

  // ──────────── 초기화 ────────────
  function init() {
    // 오늘 날짜를 플래너 기본값으로
    const today = todayStr();
    $('#planner-date').value = today;
    $('#diary-date').value = today;

    // 각 섹션 렌더링
    renderTodayRecommend();
    renderBloom();
    populateFestivalRegionFilter();
    renderFestivals();
    renderSpots();
    renderExperiences();
    renderFoods();
    renderDiary();
    renderFavorites();

    // 꽃잎 애니메이션 초기화
    updatePetalsState();

    // 페이드인 관찰
    observeNewCards();
  }

  // DOM 준비 후 실행
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
