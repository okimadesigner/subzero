/* Subzero 2.0 — Deterministic Film Stage Controller (?capture&stage=<scene>)
   Exposes window.SZ._stage for frame-by-frame capture without touching normal site behavior. */
(function () {
  'use strict';
  const params = new URLSearchParams(location.search);
  const stageName = params.get('stage');
  if (!stageName) return;

  const H = document.documentElement;
  H.classList.add('sz-stage');
  H.setAttribute('data-stage', stageName);

  const bgMode = params.get('bg') || 'transparent';
  H.setAttribute('data-stage-bg', bgMode);

  const layoutParam = params.get('layout') || 'wide';
  H.setAttribute('data-layout', layoutParam);

  const subParam = params.get('sub') || (stageName === 's1' ? 'mark' : '');
  if (subParam) H.setAttribute('data-sub', subParam);

  const themeParam = params.get('theme');
  if (themeParam && window.SZ && typeof SZ.setTheme === 'function') {
    SZ.setTheme(themeParam);
  }

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  function pauseStageAnimations(keepHeroGsap) {
    if (window.SZ && SZ.hero && SZ.hero.st) {
      try { SZ.hero.st.disable(false); } catch (_) {}
    }
    if (!keepHeroGsap && window.gsap && gsap.globalTimeline) {
      gsap.globalTimeline.pause();
    }
    if (document.getAnimations) {
      document.getAnimations().forEach((a) => {
        try { a.pause(); } catch (_) {}
      });
    }
  }

  function seekWebAnimations(timeMs) {
    if (document.getAnimations) {
      document.getAnimations().forEach((a) => {
        try {
          a.pause();
          a.currentTime = timeMs;
        } catch (_) {}
      });
    }
  }

  /* Mount scene-specific stage helpers without altering normal page DOM */
  let s5Refs = null;
  let s3Mounted = false;
  let s8Mounted = false;

  function ensureStageMount(scene) {
    if (scene === 's3' && !s3Mounted) {
      s3Mounted = true;
      const host = $('#lab .wrap > div:first-child');
      const cNumOut = $('#cNum .cn-out');
      if (host && cNumOut) {
        const box = document.createElement('div');
        box.className = 's3-num-mount';
        box.appendChild(cNumOut.cloneNode(true));
        host.appendChild(box);
      }
    }

    if (scene === 's5' && !s5Refs) {
      const pageFnd = $('.sz-page[data-page="foundations"]');
      if (pageFnd) {
        const wrap = document.createElement('div');
        wrap.className = 's5-stage';
        wrap.innerHTML = `
          <div class="s5-token-bar">
            <span class="s5-tname">--ds-colour-actionPrimary</span>
            <div class="s5-diff" id="s5Diff">
              <span class="s5-swatch-old" id="s5OldSwatch"></span>
              <span class="s5-oldhex" id="s5OldHex">#97144D</span>
              <span class="s5-arrow">→</span>
              <span class="s5-swatch"></span>
              <span class="s5-thex" id="s5Hex">#0C746C</span>
            </div>
          </div>
          <div class="s5-trio">
            <div class="s5-card" id="s5Card1">
              <div class="s5-card-head"><span>Button</span><span>@subzero/react</span></div>
              <div class="s5-card-body">
                <div style="display:flex;flex-direction:column;gap:18px;width:100%">
                  <button class="szb v-primary s-large" style="width:100%;height:76px;border-radius:16px;background:var(--ds-colour-actionPrimary);color:#fff;font:900 24px Lato,sans-serif;border:0;display:flex;align-items:center;justify-content:center;gap:12px">Approve &amp; pay</button>
                  <button class="szb v-secondary s-large" style="width:100%;height:68px;border-radius:16px;background:#fff;color:var(--ds-colour-actionPrimary);border:2px solid var(--ds-colour-actionPrimary);font:900 22px Lato,sans-serif">View breakdown</button>
                  <div style="display:flex;justify-content:space-between;align-items:center;padding-top:4px;font:700 18px Lato,sans-serif;color:var(--ds-colour-actionPrimary)">
                    <span style="text-decoration:underline">Fee schedule</span>
                    <span style="padding:6px 14px;border-radius:999px;border:1.5px solid var(--ds-colour-actionPrimary);font-size:16px">AA contrast</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="s5-card" id="s5Card2">
              <div class="s5-card-head"><span>Mobile Header</span><span>AppBar + Amount</span></div>
              <div class="s5-card-body" style="width:100%">
                <div style="width:100%;border-radius:22px;border:1.5px solid #E2E2E2;overflow:hidden;background:#fff;box-shadow:0 10px 28px rgba(0,0,0,0.06)">
                  <div style="height:64px;background:var(--ds-colour-actionPrimary);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 22px;font:900 22px Lato,sans-serif">
                    <span>Axis Corporate</span>
                    <span style="font:700 15px 'JetBrains Mono',monospace;opacity:0.9">NEFT</span>
                  </div>
                  <div style="padding:26px 22px 24px">
                    <div style="font:700 18px Lato,sans-serif;color:#575757">Transfer amount</div>
                    <div style="font:900 44px Lato,sans-serif;color:#282828;border-bottom:4px solid var(--ds-colour-actionPrimary);padding:8px 0 12px;margin-top:4px">₹1,25,00,000</div>
                    <div style="font:700 17px Lato,sans-serif;color:var(--ds-colour-actionPrimary);margin-top:12px">Verified beneficiary</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="s5-card" id="s5Card3">
              <div class="s5-card-head"><span>Controls &amp; Status</span><span>Switch + Chips</span></div>
              <div class="s5-card-body" style="width:100%">
                <div style="width:100%;display:flex;flex-direction:column;gap:30px">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <span style="font:900 26px Lato,sans-serif;color:#282828">Auto-reconcile</span>
                    <span style="width:74px;height:42px;border-radius:21px;background:var(--ds-colour-actionPrimary);position:relative;display:inline-block"><i style="position:absolute;right:5px;top:5px;width:32px;height:32px;border-radius:50%;background:#fff"></i></span>
                  </div>
                  <div style="display:flex;gap:12px">
                    <span style="flex:1;text-align:center;padding:12px 14px;border-radius:999px;background:var(--ds-colour-actionPrimary);color:#fff;font:900 19px Lato,sans-serif">NEFT</span>
                    <span style="flex:1;text-align:center;padding:12px 14px;border-radius:999px;border:2px solid var(--ds-colour-actionPrimary);color:var(--ds-colour-actionPrimary);font:900 19px Lato,sans-serif">RTGS</span>
                    <span style="flex:1;text-align:center;padding:12px 14px;border-radius:999px;border:2px solid #D0D0D0;color:#575757;font:900 19px Lato,sans-serif">IMPS</span>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:8px">
                    <div style="display:flex;justify-content:space-between;font:700 17px Lato,sans-serif;color:#575757"><span>Settlement batch</span><span style="color:var(--ds-colour-actionPrimary)">74%</span></div>
                    <div style="height:12px;border-radius:6px;background:#ECECEC;overflow:hidden">
                      <div style="width:74%;height:100%;border-radius:6px;background:var(--ds-colour-actionPrimary)"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
        pageFnd.appendChild(wrap);
        s5Refs = {
          wrap,
          hexEl: $('#s5Hex', wrap),
          diffEl: $('#s5Diff', wrap),
          oldSwatch: $('#s5OldSwatch', wrap),
          oldHex: $('#s5OldHex', wrap),
        };
      }
    }

    if (scene === 's8' && !s8Mounted) {
      s8Mounted = true;
    }
  }

  function applyMarkPose(rx, ry, zSpread, wmColor) {
    const logo = $('#logo');
    if (!logo) return;
    const mkStack = $('.mark-stack', logo);
    const mkWrap = $('.mark-wrap', logo);
    const slices = $$('.mk-slice', logo);
    const mkK = mkWrap ? mkWrap.offsetWidth / 110 : 3;
    if (mkStack) {
      mkStack.style.animation = 'none';
      mkStack.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }
    slices.forEach((s, i) => {
      const d = i - 3.5;
      const z = d * zSpread * mkK;
      const x = d * (zSpread * 0.14) * mkK;
      const y = d * (-zSpread * 0.08) * mkK;
      s.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px)`;
    });
    if (wmColor) {
      H.style.setProperty('--sz-stage-wm', wmColor);
    }
  }

  function clickSeg(containerSel, attrVal) {
    const btn = document.querySelector(`${containerSel} button[data-v="${attrVal}"]`);
    if (btn && btn.getAttribute('aria-pressed') !== 'true') {
      btn.click();
    }
    // Snap segmented indicator synchronously
    const seg = document.querySelector(containerSel);
    const ind = seg && seg.querySelector('.ind');
    if (seg && ind && btn && btn.offsetWidth) {
      ind.style.left = btn.offsetLeft + 'px';
      ind.style.width = btn.offsetWidth + 'px';
      ind.style.top = btn.offsetTop + 'px';
    }
  }

  ensureStageMount(stageName);
  const keepHeroGsap = stageName === 's1' || stageName === 's2';

  window.SZ = window.SZ || {};
  window.SZ._stage = {
    scene: stageName,
    init(cfg = {}) {
      if (cfg.sub) H.setAttribute('data-sub', cfg.sub);
      if (cfg.bg) H.setAttribute('data-stage-bg', cfg.bg);
      if (cfg.layout) H.setAttribute('data-layout', cfg.layout);
      if (cfg.theme && SZ.setTheme) SZ.setTheme(cfg.theme);
      ensureStageMount(stageName);
      pauseStageAnimations(keepHeroGsap);
    },
    seek(state = {}) {
      const f = Number(state.frame ?? 0);
      const fps = Number(state.fps ?? 30);
      const tSec = f / fps;
      const tMs = tSec * 1000;
      pauseStageAnimations(keepHeroGsap);

      if (stageName === 's1') {
        const sub = state.sub || H.getAttribute('data-sub') || 'mark';
        H.setAttribute('data-sub', sub);
        if (sub === 'mark') {
          const rx = state.rx ?? (-8 + 4 * Math.sin(tSec * 0.6));
          const ry = state.ry ?? (-14 + 12 * Math.sin(tSec * 0.5));
          const zSpread = state.zSpread ?? 16;
          applyMarkPose(rx, ry, zSpread, state.wmColor);
        } else if (SZ._capHero) {
          const p = state.progress ?? 0.72;
          SZ._capHero(p, tSec);
          if (p >= 0.82) {
            ['#frags', '#fragsCode', '#phs', '#stageGrid'].forEach((sel) => {
              const el = $(sel);
              if (el) { el.style.opacity = '0'; el.style.visibility = 'hidden'; }
            });
          } else {
            ['#frags', '#fragsCode', '#phs', '#stageGrid'].forEach((sel) => {
              const el = $(sel);
              if (el) { el.style.opacity = ''; el.style.visibility = ''; }
            });
          }
        }
      } else if (stageName === 's2') {
        if (SZ.hero && SZ.hero.st) { try { SZ.hero.st.disable(false); } catch (_) {} }
        if (SZ._capHero) SZ._capHero(1.0, 14.0);
        const dw = $('#devWrap');
        if (dw) gsap.set(dw, { x: 0, y: 0, scale: 1, autoAlpha: 1 });
        const ht = $('#heroTheme');
        if (ht) {
          const a = state.themeCtrlAlpha ?? 1;
          const dy = (1 - a) * 10;
          ht.style.setProperty('opacity', String(a), 'important');
          ht.style.setProperty('visibility', a > 0.001 ? 'visible' : 'hidden', 'important');
          ht.style.transform = `translateY(${dy.toFixed(1)}px)`;
          ht.style.pointerEvents = 'none';
        }
        if (SZ._capTheme) {
          SZ._capTheme(state.fromTheme || 'dark', state.toTheme || 'highcontrast', state.wipeProgress ?? 0.42);
        }
      } else if (stageName === 's3') {
        const lang = state.lang || 'gu';
        clickSeg('#lab .seg[data-g="lg"]', lang);
        if (state.theme) clickSeg('#lab .seg[data-g="th"]', state.theme);
        if (state.textSize) clickSeg('#lab .seg[data-g="ts"]', state.textSize);
        const ph = $('#pdev');
        if (ph && state.tiltDeg != null) {
          ph.style.transform = `scale(1.12) rotateY(${state.tiltDeg}deg)`;
        }
      } else if (stageName === 's4') {
        H.setAttribute('data-macro', state.macro ? '1' : '0');
        const v = state.variant || 'secondary';
        const sz = state.size || 'medium';
        const st = state.state || 'default';
        const ic = state.icon || 'trailing';
        const ctab = state.codeTab || 'react';
        const map = [
          ['variant', v],
          ['size', sz],
          ['state', st],
          ['icon', ic],
        ];
        map.forEach(([p, val]) => {
          const btn = document.querySelector(`#play .ch[data-p="${p}"] button[data-v="${val}"]`);
          if (btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
        });
        const tabBtn = document.querySelector(`#play .ctabs button[data-c="${ctab}"]`);
        if (tabBtn && tabBtn.getAttribute('aria-pressed') !== 'true') tabBtn.click();
        const pbtn = $('#pbtn');
        if (pbtn) {
          $('#selsz').textContent = `W ${Math.round(pbtn.offsetWidth)} × H ${Math.round(pbtn.offsetHeight)}`;
        }
        // Deterministically highlight specified code lines
        if (Array.isArray(state.flashLines)) {
          const lns = $$('#code .ln');
          lns.forEach((ln, idx) => {
            if (state.flashLines.includes(idx)) {
              ln.style.background = `rgba(237, 17, 100, ${state.flashAlpha ?? 0.28})`;
            } else {
              ln.style.background = '';
            }
          });
        }
      } else if (stageName === 's5') {
        ensureStageMount('s5');
        const hex = state.tokenHex || '#0C746C';
        const prevHex = state.prevHex || '#97144D';
        H.style.setProperty('--ds-colour-actionPrimary', hex);
        if (s5Refs) {
          if (s5Refs.hexEl) s5Refs.hexEl.textContent = hex.toUpperCase();
          if (s5Refs.oldHex) s5Refs.oldHex.textContent = prevHex.toUpperCase();
          if (s5Refs.oldSwatch) s5Refs.oldSwatch.style.background = prevHex;
          const arrowEl = s5Refs.diffEl && s5Refs.diffEl.querySelector('.s5-arrow');
          const showBefore = prevHex.toUpperCase() !== hex.toUpperCase() && state.showDiff !== false;
          if (s5Refs.oldHex) s5Refs.oldHex.style.display = showBefore ? '' : 'none';
          if (s5Refs.oldSwatch) s5Refs.oldSwatch.style.display = showBefore ? '' : 'none';
          if (arrowEl) arrowEl.style.display = showBefore ? '' : 'none';
        }
      } else if (stageName === 's6') {
        const idx = Math.max(0, Math.min(19, Number(state.spacingIdx ?? 12)));
        const rng = $('#trange');
        if (rng) {
          rng.value = String(idx);
          rng.dispatchEvent(new Event('input', { bubbles: true }));
        }
        // Force synchronous update of #tnm if delayed by 160ms setTimeout
        const SP = [['zero',0],['deepfreeze',2],['quickfreeze',4],['gelid',6],['glacial',8],['frostbite',12],['bittercold',16],['cool',20],['mild',24],['pleasant',28],['warm',32],['tepid',36],['tropical',40],['hot',44],['blazing',48],['molten',64],['superheated',80],['meltdown',96],['whitehot',112],['plasma',128]];
        const item = SP[idx] || SP[0];
        const tnm = $('#tnm');
        if (tnm) { tnm.classList.remove('flip'); tnm.textContent = item[0]; }
      } else if (stageName === 's7') {
        clickSeg('#lab .seg[data-g="th"]', state.theme || 'hc');
        clickSeg('#lab .seg[data-g="ts"]', state.textSize || '1.3');
      } else if (stageName === 's8') {
        ensureStageMount('s8');
        if (SZ._capWrite) SZ._capWrite(state.writeIdx ?? 2, state.writeProgress ?? 1.0);
      } else if (stageName === 's9') {
        const aiTimeMs = state.aiTimeMs ?? (Math.abs(state.aiDelaySec ?? -2.75) * 1000);
        seekWebAnimations(aiTimeMs);
      } else if (stageName === 's10') {
        const activeIdx = state.activeIdx ?? 0;
        $$('#racc .role').forEach((r, k) => r.classList.toggle('on', k === activeIdx));
      } else if (stageName === 's11') {
        const rx = state.rx ?? -6;
        const ry = state.ry ?? 0;
        const zSpread = state.zSpread ?? 16;
        applyMarkPose(rx, ry, zSpread, state.wmColor || '#FFFFFF');
      }

      if (window.gsap && gsap.globalTimeline) {
        gsap.globalTimeline.pause();
        // s1 and s2 drive their paused hero timeline explicitly via SZ._capHero / SZ._capTheme
        if (stageName !== 's1' && stageName !== 's2') {
          gsap.globalTimeline.time(tSec);
        }
      }
      if (stageName !== 's9') {
        seekWebAnimations(tMs);
      }
    },
    getMetrics() {
      const selectors = {
        s1: ['#logo', '#devWrap'],
        s2: ['#devWrap', '#heroTheme'],
        s3: ['#ph', '.s3-num-mount'],
        s4: ['#play .pgg'],
        s5: ['.s5-stage', '.s5-trio'],
        s6: ['#temp .wrap'],
        s7: ['#ph', '#lab .cr'],
        s8: ['.s8-stage', '#write .cbox'],
        s9: ['#ai .aig'],
        s10: ['#racc'],
        s11: ['#logo'],
      }[stageName] || [];
      const out = {};
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el) {
          const r = el.getBoundingClientRect();
          out[sel] = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
        }
      }
      return out;
    },
  };
})();
