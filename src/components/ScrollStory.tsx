import React, {useEffect, useRef, useState, useCallback} from 'react';
import {
  BeatKey,
  CLIPS,
  ClipMeta,
  HOTSPOTS,
  SEGMENTS,
  STILLS,
  StillKey,
  SYRUPS,
  SyrupKey,
  TOTAL_SCREENS,
  formatEGP,
} from '../data/catalog';

interface ScrollStoryProps {
  onAddStoryItem: (payload: {
    productId: string;
    nameAr: string;
    variantAr: string;
    unitPriceEgp: number;
    thumbnail: string;
  }) => void;
  onJumpToShop: () => void;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DyeAnim {
  from: SyrupKey;
  to: SyrupKey;
  start: number;
  seed: number;
}

export const ScrollStory: React.FC<ScrollStoryProps> = ({
  onAddStoryItem,
  onJumpToShop,
}) => {
  const storyRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const hotspotRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [activeBeat, setActiveBeat] = useState<BeatKey>('hero');
  const [selectedSyrup, setSelectedSyrup] = useState<SyrupKey>('honey');
  const [activeBand, setActiveBand] = useState<number>(-1);
  const [pillText, setPillText] = useState<string>('');

  // Mutable engine refs for 60fps requestAnimationFrame loop without React re-render churn
  const engineRef = useRef({
    target: 0,
    shown: 0,
    beat: 'hero' as BeatKey,
    syrup: 'honey' as SyrupKey,
    dye: null as DyeAnim | null,
    activeBand: -1,
    hoverBand: -1,
    dim: 0,
    dirty: true,
    reducedMotion: false,
    stills: {} as Partial<Record<StillKey, HTMLImageElement>>,
    frames: {
      c1: [] as Array<HTMLImageElement | null>,
      c2: [] as Array<HTMLImageElement | null>,
      c3: [] as Array<HTMLImageElement | null>,
    },
    rect: {x: 0, y: 0, w: 1920, h: 1080} as Rect,
    maskCanvas: null as HTMLCanvasElement | null,
    compCanvas: null as HTMLCanvasElement | null,
  });

  const computeBeat = useCallback((t: number): BeatKey => {
    const c1 = SEGMENTS[1];
    const turn = SEGMENTS[2];
    const c2 = SEGMENTS[4];
    const c3 = SEGMENTS[6];

    if (t < c1.start + 0.1 * c1.length) return 'hero';
    if (t >= c1.end - 0.06 * c1.length && t < turn.end - 0.25 * turn.length)
      return 'turn';
    if (t >= turn.end && t < c2.start + 0.08 * c2.length) return 'two';
    if (t >= c2.end - 0.04 * c2.length && t < c3.start + 0.08 * c3.length)
      return 'more';
    if (t >= c3.end - 0.08 * c3.length) return 'told';
    return 'none';
  }, []);

  const handleSyrupSelect = useCallback((nextKey: SyrupKey) => {
    const eng = engineRef.current;
    const now = performance.now();
    let fromKey = eng.syrup;
    if (eng.dye) {
      const elapsed = now - eng.dye.start;
      fromKey = elapsed / 760 >= 0.5 ? eng.dye.to : eng.dye.from;
    }
    if (fromKey === nextKey && !eng.dye) {
      return;
    }
    eng.syrup = nextKey;
    setSelectedSyrup(nextKey);
    if (eng.reducedMotion) {
      eng.dye = null;
    } else {
      eng.dye = {
        from: fromKey,
        to: nextKey,
        start: now,
        seed: Math.random() * 100,
      };
    }
    eng.dirty = true;
  }, []);

  const scrollToTurn = useCallback(() => {
    const story = storyRef.current;
    if (!story) return;
    const storyTop = story.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, story.offsetHeight - window.innerHeight);
    const turnStart = SEGMENTS[2].start;
    const dest = storyTop + (turnStart / TOTAL_SCREENS) * scrollable;
    window.scrollTo({
      top: dest,
      behavior: engineRef.current.reducedMotion ? 'auto' : 'smooth',
    });
  }, []);

  useEffect(() => {
    const eng = engineRef.current;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    eng.reducedMotion = mediaQuery.matches;
    const onMqChange = (e: MediaQueryListEvent) => {
      eng.reducedMotion = e.matches;
      eng.dirty = true;
    };
    mediaQuery.addEventListener('change', onMqChange);

    // Failsafe to trigger hero text entrance even if network is slow
    const failsafeTimer = window.setTimeout(() => {
      document.documentElement.classList.add('loaded');
    }, 1800);

    // Load all 7 stills with crossOrigin="anonymous", hero first
    const stillOrder: StillKey[] = [
      'hero',
      'honey',
      'vanilla',
      'straw',
      'cocoa',
      'three',
      'seated',
    ];
    stillOrder.forEach((key) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        eng.stills[key] = img;
        eng.dirty = true;
        if (key === 'hero') {
          requestAnimationFrame(() => {
            document.documentElement.classList.add('loaded');
          });
        }
      };
      img.src = STILLS[key];
    });

    // Sequential clip frame cache (skipped if reducedMotion)
    let cancelled = false;
    const objectUrls: string[] = [];

    const cacheClip = async (clip: ClipMeta): Promise<void> => {
      if (cancelled || eng.reducedMotion) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rawW = Math.round(
        Math.max(window.innerWidth, window.innerHeight * (16 / 9)) * dpr
      );
      const maxCap = window.innerWidth < 700 ? 960 : 1280;
      const cw = Math.max(854, Math.min(maxCap, rawW));
      const ch = Math.round((cw * 9) / 16);

      const offCanvas = document.createElement('canvas');
      offCanvas.width = cw;
      offCanvas.height = ch;
      const offCtx = offCanvas.getContext('2d');
      if (!offCtx) return;

      const frameArr: Array<HTMLImageElement | null> = new Array(
        clip.lastFrame + 1
      ).fill(null);
      eng.frames[clip.id] = frameArr;

      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.src = clip.url;

      const grabFrame = (slot: number) => {
        if (
          cancelled ||
          slot < 0 ||
          slot > clip.lastFrame ||
          frameArr[slot] !== null
        )
          return;
        try {
          offCtx.drawImage(video, 0, 0, cw, ch);
          offCanvas.toBlob(
            (blob) => {
              if (!blob || cancelled) return;
              const url = URL.createObjectURL(blob);
              objectUrls.push(url);
              const img = new Image();
              img.src = url;
              const markReady = () => {
                if (cancelled) return;
                frameArr[slot] = img;
                eng.dirty = true;
              };
              if (typeof img.decode === 'function') {
                img.decode().then(markReady).catch(markReady);
              } else {
                img.onload = markReady;
              }
            },
            'image/jpeg',
            0.88
          );
        } catch {
          // Ignore tainted/transient draw frame errors
        }
      };

      await new Promise<void>((resolve) => {
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          resolve();
        };

        const safetyTimer = window.setTimeout(finish, 20000);

        const onReady = () => {
          const hasRVFC =
            'requestVideoFrameCallback' in HTMLVideoElement.prototype;
          if (hasRVFC) {
            const step = (
              _now: number,
              meta: {mediaTime: number}
            ) => {
              if (cancelled || finished) return;
              const idx = Math.round(meta.mediaTime * 25);
              grabFrame(idx);
              if (meta.mediaTime * 25 >= clip.lastFrame + 0.5 || video.ended) {
                window.clearTimeout(safetyTimer);
                finish();
                return;
              }
              (
                video as HTMLVideoElement & {
                  requestVideoFrameCallback: (
                    cb: (now: number, meta: {mediaTime: number}) => void
                  ) => void;
                }
              ).requestVideoFrameCallback(step);
            };
            (
              video as HTMLVideoElement & {
                requestVideoFrameCallback: (
                  cb: (now: number, meta: {mediaTime: number}) => void
                ) => void;
              }
            ).requestVideoFrameCallback(step);
            video.play().catch(() => {
              window.clearTimeout(safetyTimer);
              finish();
            });
          } else {
            window.clearTimeout(safetyTimer);
            finish();
          }
        };

        video.addEventListener('loadeddata', onReady, {once: true});
        video.addEventListener(
          'ended',
          () => {
            window.clearTimeout(safetyTimer);
            finish();
          },
          {once: true}
        );
        video.addEventListener(
          'error',
          () => {
            window.clearTimeout(safetyTimer);
            finish();
          },
          {once: true}
        );
        video.load();
      });

      // Fill any missing slots by seeking directly
      try {
        video.pause();
      } catch {
        // ignore
      }
      for (let n = 0; n <= clip.lastFrame; n++) {
        if (cancelled) break;
        if (frameArr[n] !== null) continue;
        await new Promise<void>((res) => {
          const timeout = window.setTimeout(res, 350);
          const onSeeked = () => {
            window.clearTimeout(timeout);
            grabFrame(n);
            res();
          };
          video.addEventListener('seeked', onSeeked, {once: true});
          try {
            video.currentTime = (n + 0.5) / 25;
          } catch {
            window.clearTimeout(timeout);
            res();
          }
        });
      }

      video.removeAttribute('src');
      video.load();
    };

    (async () => {
      for (const clip of CLIPS) {
        if (cancelled) break;
        await cacheClip(clip);
      }
    })();

    // Scroll listener updates target immediately
    const updateScrollTarget = () => {
      const story = storyRef.current;
      if (!story) return;
      const rect = story.getBoundingClientRect();
      const scrollable = Math.max(1, story.offsetHeight - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
      const nextTarget = raw * TOTAL_SCREENS;
      if (Math.abs(nextTarget - eng.target) > 1e-6) {
        eng.target = nextTarget;
        eng.dirty = true;
      }
    };

    const onResize = () => {
      eng.dirty = true;
    };

    window.addEventListener('scroll', updateScrollTarget, {passive: true});
    window.addEventListener('resize', onResize, {passive: true});
    updateScrollTarget();

    // Helper: draw image into R with edge feathering
    const computeRect = (W: number, H: number): Rect => {
      if (W / H >= 1.15 && W > 820) {
        const s = (0.92 * H) / 1080;
        const w = 1920 * s;
        const h = 1080 * s;
        return {
          x: (W - w) / 2,
          y: (H - h) / 2 - 0.035 * H,
          w,
          h,
        };
      } else {
        const k = W < 600 ? 2.45 : 1.95;
        const s = Math.min((W * k) / 1920, (H * 1.05) / 1080);
        const w = 1920 * s;
        const h = 1080 * s;
        return {
          x: (W - w) / 2,
          y: (H - h) / 2,
          w,
          h,
        };
      }
    };

    const drawFeather = (
      ctx: CanvasRenderingContext2D,
      W: number,
      H: number,
      R: Rect
    ) => {
      const sideW = R.w * 0.2;
      if (R.x > -2) {
        const gL = ctx.createLinearGradient(R.x, 0, R.x + sideW, 0);
        gL.addColorStop(0, '#FAF2D8');
        gL.addColorStop(1, 'rgba(250, 242, 216, 0)');
        ctx.fillStyle = gL;
        ctx.fillRect(R.x - 2, 0, sideW + 2, H);
      }
      if (R.x + R.w < W + 2) {
        const gR = ctx.createLinearGradient(R.x + R.w - sideW, 0, R.x + R.w, 0);
        gR.addColorStop(0, 'rgba(250, 242, 216, 0)');
        gR.addColorStop(1, '#FAF2D8');
        ctx.fillStyle = gR;
        ctx.fillRect(R.x + R.w - sideW, 0, sideW + 2, H);
      }
      const edgeH = R.h * 0.08;
      if (R.y > -2) {
        const gT = ctx.createLinearGradient(0, R.y, 0, R.y + edgeH);
        gT.addColorStop(0, '#FAF2D8');
        gT.addColorStop(1, 'rgba(250, 242, 216, 0)');
        ctx.fillStyle = gT;
        ctx.fillRect(0, R.y - 2, W, edgeH + 2);
      }
      if (R.y + R.h < H + 2) {
        const gB = ctx.createLinearGradient(0, R.y + R.h - edgeH, 0, R.y + R.h);
        gB.addColorStop(0, 'rgba(250, 242, 216, 0)');
        gB.addColorStop(1, '#FAF2D8');
        ctx.fillStyle = gB;
        ctx.fillRect(0, R.y + R.h - edgeH, W, edgeH + 2);
      }
    };

    const findNearestFrame = (
      arr: Array<HTMLImageElement | null>,
      idx: number
    ): HTMLImageElement | null => {
      if (idx >= 0 && idx < arr.length && arr[idx]) return arr[idx];
      for (let d = 1; d <= 11; d++) {
        if (idx - d >= 0 && arr[idx - d]) return arr[idx - d];
        if (idx + d < arr.length && arr[idx + d]) return arr[idx + d];
      }
      return null;
    };

    const drawClipAt = (
      ctx: CanvasRenderingContext2D,
      clip: ClipMeta,
      p: number,
      R: Rect
    ) => {
      const clampedP = Math.max(0, Math.min(1, p));
      if (eng.reducedMotion) {
        const still =
          eng.stills[clampedP < 0.5 ? clip.startStill : clip.endStill];
        if (still) ctx.drawImage(still, R.x, R.y, R.w, R.h);
        return;
      }
      const arr = eng.frames[clip.id];
      const f = clampedP * clip.lastFrame;
      const lo = Math.floor(f);
      const hi = Math.min(clip.lastFrame, lo + 1);
      const alpha = f - lo;

      const imgA = findNearestFrame(arr, lo);
      const imgB = findNearestFrame(arr, hi);

      if (imgA) {
        ctx.drawImage(imgA, R.x, R.y, R.w, R.h);
        if (imgB && imgB !== imgA && alpha > 0.005) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.drawImage(imgB, R.x, R.y, R.w, R.h);
          ctx.restore();
        }
      } else {
        const fallback =
          eng.stills[clampedP < 0.5 ? clip.startStill : clip.endStill];
        if (fallback) ctx.drawImage(fallback, R.x, R.y, R.w, R.h);
      }
    };

    const drawDye = (
      ctx: CanvasRenderingContext2D,
      R: Rect,
      now: number
    ): boolean => {
      const dye = eng.dye;
      if (!dye) {
        const still = eng.stills[eng.syrup];
        if (still) ctx.drawImage(still, R.x, R.y, R.w, R.h);
        return false;
      }
      const t = Math.min(1, (now - dye.start) / 760);
      if (t >= 1) {
        eng.dye = null;
        const still = eng.stills[dye.to];
        if (still) ctx.drawImage(still, R.x, R.y, R.w, R.h);
        return false;
      }

      const fromImg = eng.stills[dye.from];
      const toImg = eng.stills[dye.to];
      if (fromImg) ctx.drawImage(fromImg, R.x, R.y, R.w, R.h);
      if (!toImg) return true;

      if (!eng.maskCanvas) eng.maskCanvas = document.createElement('canvas');
      if (!eng.compCanvas) eng.compCanvas = document.createElement('canvas');

      const maskW = Math.max(120, Math.round(R.w / 3));
      const maskH = Math.max(80, Math.round(R.h / 3));
      if (eng.maskCanvas.width !== maskW || eng.maskCanvas.height !== maskH) {
        eng.maskCanvas.width = maskW;
        eng.maskCanvas.height = maskH;
      }
      const compW = Math.max(120, Math.round(R.w));
      const compH = Math.max(80, Math.round(R.h));
      if (eng.compCanvas.width !== compW || eng.compCanvas.height !== compH) {
        eng.compCanvas.width = compW;
        eng.compCanvas.height = compH;
      }

      const mCtx = eng.maskCanvas.getContext('2d');
      const cCtx = eng.compCanvas.getContext('2d');
      if (!mCtx || !cCtx) return true;

      // Draw organic blurred blob on mask
      mCtx.clearRect(0, 0, maskW, maskH);
      mCtx.save();
      mCtx.filter = `blur(${Math.max(2, maskW * 0.012)}px)`;
      mCtx.fillStyle = '#ffffff';
      const cx = maskW * 0.5;
      const cy = maskH * 0.6;
      const e = t * (1.15 - 0.15 * t);
      const baseR = 0.185 * maskW * e;

      mCtx.beginPath();
      const steps = 72;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const wobble =
          1 +
          0.16 * Math.sin(5 * a + dye.seed + 5 * t) +
          0.09 * Math.sin(9 * a - 1.7 * dye.seed - 3.4 * t) +
          0.05 * Math.sin(14 * a + 0.6 * dye.seed);
        const r = baseR * wobble;
        const px = cx + Math.cos(a) * r * 1.25;
        const py = cy + Math.sin(a) * r * 0.9;
        if (i === 0) mCtx.moveTo(px, py);
        else mCtx.lineTo(px, py);
      }
      mCtx.closePath();
      mCtx.fill();
      mCtx.restore();

      // Composite destination-in on second offscreen canvas
      cCtx.clearRect(0, 0, compW, compH);
      cCtx.globalCompositeOperation = 'source-over';
      cCtx.drawImage(toImg, 0, 0, compW, compH);
      cCtx.globalCompositeOperation = 'destination-in';
      cCtx.drawImage(eng.maskCanvas, 0, 0, compW, compH);

      ctx.drawImage(eng.compCanvas, R.x, R.y, R.w, R.h);
      return true;
    };

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;

      // Exponential lerp smoothing
      const diff = eng.target - eng.shown;
      if (Math.abs(diff) < 0.0005 || eng.reducedMotion) {
        if (eng.shown !== eng.target) {
          eng.shown = eng.target;
          eng.dirty = true;
        }
      } else {
        const factor = 1 - Math.exp(-dt / 150);
        eng.shown += diff * factor;
        eng.dirty = true;
      }

      // Beat visibility from target (instant reaction)
      const nextBeat = computeBeat(eng.target);
      if (nextBeat !== eng.beat) {
        eng.beat = nextBeat;
        setActiveBeat(nextBeat);
        if (nextBeat !== 'more') {
          eng.activeBand = -1;
          eng.hoverBand = -1;
          setActiveBand(-1);
        }
        eng.dirty = true;
      }

      // Reset syrup to honey 0.02 screens into c2
      const c2Seg = SEGMENTS[4];
      if (eng.shown >= c2Seg.start + 0.02 && (eng.syrup !== 'honey' || eng.dye)) {
        eng.syrup = 'honey';
        eng.dye = null;
        setSelectedSyrup('honey');
        eng.dirty = true;
      }

      // Hover dimming animation on Beat 5
      const goalDim = eng.beat === 'more' && eng.activeBand >= 0 ? 1 : 0;
      if (Math.abs(goalDim - eng.dim) > 0.005) {
        eng.dim += (goalDim - eng.dim) * (eng.reducedMotion ? 1 : 0.18);
        eng.dirty = true;
      } else if (eng.dim !== goalDim) {
        eng.dim = goalDim;
        eng.dirty = true;
      }

      if (!eng.dirty && !eng.dye) return;
      eng.dirty = false;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetCW = Math.round(W * dpr);
      const targetCH = Math.round(H * dpr);

      if (canvas.width !== targetCW || canvas.height !== targetCH) {
        canvas.width = targetCW;
        canvas.height = targetCH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#FAF2D8';
      ctx.fillRect(0, 0, W, H);

      const R = computeRect(W, H);
      eng.rect = R;

      // Determine what frame to draw from `shown`
      const s = eng.shown;
      const [heroS, c1S, turnS, twoS, c2S, moreS, c3S] = SEGMENTS;

      if (s < c1S.start) {
        const heroImg = eng.stills.hero;
        if (heroImg) ctx.drawImage(heroImg, R.x, R.y, R.w, R.h);
      } else if (s < turnS.start) {
        drawClipAt(ctx, CLIPS[0], (s - c1S.start) / c1S.length, R);
      } else if (s < c2S.start) {
        if (eng.syrup !== 'honey' || eng.dye) {
          const stillAnimating = drawDye(ctx, R, now);
          if (stillAnimating) eng.dirty = true;
        } else {
          const honeyImg = eng.stills.honey;
          if (honeyImg) ctx.drawImage(honeyImg, R.x, R.y, R.w, R.h);
        }
        void twoS;
      } else if (s < moreS.start) {
        drawClipAt(ctx, CLIPS[1], (s - c2S.start) / c2S.length, R);
      } else if (s < c3S.start) {
        drawClipAt(ctx, CLIPS[1], 1, R);
      } else if (s < SEGMENTS[7].start) {
        drawClipAt(ctx, CLIPS[2], (s - c3S.start) / c3S.length, R);
      } else {
        drawClipAt(ctx, CLIPS[2], 1, R);
      }

      // Dimming overlay on Beat 5 when a pancake band is hovered/tapped
      if (eng.dim > 0.005 && eng.activeBand >= 0 && eng.activeBand < 3) {
        const band = HOTSPOTS[eng.activeBand];
        const sx = (px: number) => R.x + (px / 1920) * R.w;
        const sy = (py: number) => R.y + (py / 1080) * R.h;

        ctx.save();
        ctx.beginPath();
        ctx.rect(
          sx(540),
          sy(330),
          sx(1385) - sx(540),
          sy(860) - sy(330)
        );
        ctx.rect(
          sx(680),
          sy(band.yMin),
          sx(1245) - sx(680),
          sy(band.yMax) - sy(band.yMin)
        );
        ctx.fillStyle = `rgba(250, 242, 216, ${0.55 * eng.dim})`;
        ctx.fill('evenodd');
        ctx.restore();
      }

      drawFeather(ctx, W, H, R);

      // Update hotspot & pill positions mapped through R
      HOTSPOTS.forEach((hs) => {
        const btn = hotspotRefs.current[hs.id];
        if (btn) {
          btn.style.left = `${R.x + (hs.x / 1920) * R.w}px`;
          btn.style.top = `${R.y + (hs.y / 1080) * R.h}px`;
        }
      });

      const pill = pillRef.current;
      if (pill && eng.activeBand >= 0 && eng.activeBand < 3) {
        const hs = HOTSPOTS[eng.activeBand];
        pill.style.left = `${R.x + (962 / 1920) * R.w}px`;
        pill.style.top = `${R.y + ((hs.yMin + 6) / 1080) * R.h}px`;
      }

      void heroS;
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(failsafeTimer);
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('resize', onResize);
      mediaQuery.removeEventListener('change', onMqChange);
      objectUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [computeBeat]);

  // Canvas pointer tracking for Beat 5 pancake bands
  const handleStageMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const eng = engineRef.current;
      if (eng.beat !== 'more') return;
      const R = eng.rect;
      const fx = ((e.clientX - R.x) / R.w) * 1920;
      const fy = ((e.clientY - R.y) / R.h) * 1080;

      if (fx >= 680 && fx <= 1245) {
        const found = HOTSPOTS.findIndex(
          (h) => fy >= h.yMin && fy <= h.yMax
        );
        if (found !== -1) {
          if (eng.activeBand !== found) {
            eng.activeBand = found;
            setActiveBand(found);
            setPillText(HOTSPOTS[found].pillAr);
            eng.dirty = true;
          }
          return;
        }
      }
      if (eng.activeBand !== -1 && eng.hoverBand === -1) {
        eng.activeBand = -1;
        setActiveBand(-1);
        eng.dirty = true;
      }
    },
    []
  );

  const handleStageMouseLeave = useCallback(() => {
    const eng = engineRef.current;
    eng.hoverBand = -1;
    if (eng.activeBand !== -1) {
      eng.activeBand = -1;
      setActiveBand(-1);
      eng.dirty = true;
    }
  }, []);

  const activateHotspot = useCallback((idx: number) => {
    const eng = engineRef.current;
    eng.hoverBand = idx;
    eng.activeBand = idx;
    setActiveBand(idx);
    setPillText(HOTSPOTS[idx].pillAr);
    eng.dirty = true;
  }, []);

  const deactivateHotspot = useCallback(() => {
    const eng = engineRef.current;
    eng.hoverBand = -1;
    eng.activeBand = -1;
    setActiveBand(-1);
    eng.dirty = true;
  }, []);

  const currentSyrupObj =
    SYRUPS.find((s) => s.key === selectedSyrup) || SYRUPS[0];

  const handleAddTwo = () => {
    onAddStoryItem({
      productId: `stacks-two-${currentSyrupObj.key}`,
      nameAr: 'ستاكـس الثنائي الكلاسيكي',
      variantAr: `${currentSyrupObj.nameAr} · قرصان`,
      unitPriceEgp: 185,
      thumbnail: STILLS[currentSyrupObj.still],
    });
  };

  const handleAddThree = () => {
    onAddStoryItem({
      productId: 'stacks-three-honey',
      nameAr: 'ستاكـس الثلاثي الفاخر',
      variantAr: 'عسل طبيعي · ٣ أقراص',
      unitPriceEgp: 245,
      thumbnail: STILLS.three,
    });
  };

  return (
    <section
      id="story"
      ref={storyRef}
      style={{'--screens': TOTAL_SCREENS} as React.CSSProperties}
      aria-label="قصة ستاكـس التفاعلية"
    >
      <div
        id="stage"
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
      >
        <canvas id="scene" ref={canvasRef} aria-hidden="true" />

        {/* Beat 0 — Hero */}
        <div
          className={`beat ${activeBeat === 'hero' ? 'on' : ''}`}
          data-beat="hero"
        >
          <div className="hero-top">
            <p className="eyebrow fx">ستاكـس · بان كيك باللبن الرائب</p>
            <p className="copy fx d1 mt-3">
              قرصان سميكان من البان كيك الطازج، مطهوان ببطء على الصاج الحديدي.
              اسكب العسل الذهبي، واستمتع بلحظتك.
            </p>
          </div>

          <h1 className="big hero-head" aria-label="من الصعب أن تقول لا.">
            <span className="hero-line">
              <span>من الصعب</span>
            </span>
            <span className="hero-line line-2">
              <span>أن تقول لا.</span>
            </span>
          </h1>

          <button
            type="button"
            onClick={scrollToTurn}
            aria-label="مرر للأسفل لبدء القصة"
            className="scroll-badge fx d2"
          >
            <svg
              className="scroll-badge-ring"
              viewBox="0 0 120 120"
              aria-hidden="true"
            >
              <defs>
                <path
                  id="badgeCirclePath"
                  d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0"
                />
              </defs>
              <text
                fill="#3F2E12"
                fontSize="10.2"
                fontWeight="700"
                letterSpacing="0.06em"
              >
                <textPath href="#badgeCirclePath" startOffset="0%">
                  لقمة أخرى · مرر للأسفل · لقمة أخرى · مرر للأسفل ·
                </textPath>
              </text>
            </svg>
            <span className="scroll-badge-core" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                className="w-[44%] h-[44%]"
                fill="none"
                stroke="#FFFBEF"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <polyline points="6 13 12 19 18 13" />
              </svg>
            </span>
          </button>
        </div>

        {/* Beat 2 — YOUR TURN */}
        <div
          className={`beat ${activeBeat === 'turn' ? 'on' : ''}`}
          data-beat="turn"
        >
          <h2 className="big beat-title fx">دورك الآن.</h2>
        </div>

        {/* Beat 3 — STACKS TWO + Syrup Dye */}
        <div
          className={`beat ${activeBeat === 'two' ? 'on' : ''}`}
          data-beat="two"
        >
          <div className="beat-top">
            <p className="eyebrow fx">ستاكـس · الثنائي الكلاسيكي</p>
            <p className="copy fx d1 mt-2.5">
              قرصان باللبن الرائب مع زبدة طازجة. اختر الصوص المفضل وشاهده
              يتغلغل في كل طبقة.
            </p>
          </div>

          <div className="story-price fx d1">
            <div className="story-price-num tabular-nums">{formatEGP(185)}</div>
            <div className="story-price-sub">للطبق الواحد · يكفي فرد</div>
          </div>

          <div
            className="swatches fx d2"
            role="group"
            aria-label="اختر نوع الصوص"
          >
            {SYRUPS.map((syrup) => (
              <button
                key={syrup.key}
                type="button"
                aria-label={syrup.nameAr}
                title={syrup.nameAr}
                aria-pressed={selectedSyrup === syrup.key}
                onClick={() => handleSyrupSelect(syrup.key)}
                className="swatch"
                style={{backgroundColor: syrup.color}}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddTwo}
            className="story-add fx d3"
          >
            أضف للسلة
          </button>

          <h2 className="big beat-title fx">ستاكـس الثنائي.</h2>
        </div>

        {/* Beat 5 — ONE MORE + Hotspots & Dimming */}
        <div
          className={`beat ${activeBeat === 'more' ? 'on' : ''}`}
          data-beat="more"
        >
          <div className="beat-top">
            <p className="eyebrow fx">ستاكـس · الثلاثي الفاخر</p>
            <p className="copy fx d1 mt-2.5">
              قرص ثالث دافئ يهبط فوق الطبق. نفس العسل الذهبي بوفرة مضاعفة، بلا
              ندم ولا بقايا.
            </p>
          </div>

          <div className="story-price fx d1">
            <div className="story-price-num tabular-nums">{formatEGP(245)}</div>
            <div className="story-price-sub">للطبق الواحد · وجبة مشبعة</div>
          </div>

          {/* Physical coordinate overlay in LTR space so canvas pixel mapping is 1:1 */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{direction: 'ltr'}}
          >
            {HOTSPOTS.map((hs, idx) => (
              <button
                key={hs.id}
                ref={(el) => {
                  hotspotRefs.current[hs.id] = el;
                }}
                type="button"
                aria-label={hs.labelAr}
                data-active={activeBand === idx ? 'true' : 'false'}
                onMouseEnter={() => activateHotspot(idx)}
                onMouseLeave={deactivateHotspot}
                onClick={() =>
                  activeBand === idx
                    ? deactivateHotspot()
                    : activateHotspot(idx)
                }
                className="hotspot fx d2"
              >
                <span className="hotspot-dot" />
              </button>
            ))}

            <div
              id="pill"
              ref={pillRef}
              className={activeBeat === 'more' && activeBand >= 0 ? 'show' : ''}
            >
              {pillText}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddThree}
            className="story-add fx d3"
          >
            أضف للسلة
          </button>

          <h2 className="big beat-title fx">طبقة إضافية.</h2>
        </div>

        {/* Beat 7 — TOLD YOU */}
        <div
          className={`beat ${activeBeat === 'told' ? 'on' : ''}`}
          data-beat="told"
        >
          <div className="story-price fx d1">
            <div className="story-price-num tabular-nums">{formatEGP(245)}</div>
            <div className="story-price-sub">للطبق الواحد · وجبة مشبعة</div>
          </div>

          <button
            type="button"
            onClick={handleAddThree}
            className="story-add fx d2"
          >
            أضف للسلة
          </button>

          <button
            type="button"
            onClick={onJumpToShop}
            className="story-jump-shop fx d2"
          >
            تصفح المتجر الكامل ↓
          </button>

          <h2 className="big beat-title sm fx">
            أخبرناك.
            <br className="md:hidden" /> من الصعب أن تقول لا.
          </h2>
        </div>
      </div>
    </section>
  );
};
