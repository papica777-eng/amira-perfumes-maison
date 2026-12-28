<script lang="ts">
  import { onMount } from 'svelte';

  let canvasEl: HTMLCanvasElement | undefined;

  onMount(() => {
    if (!canvasEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let visible = true;
    let w = (canvasEl.width = canvasEl.offsetWidth || 1200);
    let h = (canvasEl.height = canvasEl.offsetHeight || 680);

    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.15 - Math.random() * 0.35,
      a: 0.15 + Math.random() * 0.45,
    }));

    const onResize = () => {
      if (!canvasEl) return;
      w = canvasEl.width = canvasEl.offsetWidth || 1200;
      h = canvasEl.height = canvasEl.offsetHeight || 680;
    };

    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    obs.observe(canvasEl);
    window.addEventListener('resize', onResize, { passive: true });

    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, `rgba(242, 223, 180, ${p.a})`);
        g.addColorStop(0.5, `rgba(212, 175, 55, ${p.a * 0.45})`);
        g.addColorStop(1, 'rgba(212, 175, 55, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      window.removeEventListener('resize', onResize);
    };
  });
</script>

<div class="hero-canvas-wrap" aria-hidden="true">
  <canvas bind:this={canvasEl}></canvas>
</div>
