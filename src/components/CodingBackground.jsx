import React, { useEffect, useRef } from "react";

const CODE_TOKENS = [
  "{ }",
  "</>",
  "=>",
  "O(log n)",
  "01",
  "10",
  "[ ]",
  "::",
  "&&",
  "++",
  "dp[i]",
  "dfs()",
  "#include",
  "return",
];

/**
 * Subtle, low-opacity animated coding background rendered on a fixed canvas.
 */
const CodingBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let animationFrameId;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const tokenCount = Math.min(34, Math.max(16, Math.floor(width / 48)));
    const particles = Array.from({ length: tokenCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -0.15 - Math.random() * 0.25,
      text: CODE_TOKENS[idx % CODE_TOKENS.length],
      size: 11 + (idx % 3) * 1.5,
      alpha: 0.06 + Math.random() * 0.08,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Draw subtle connecting lines between nearby code nodes
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170) {
            const lineAlpha = (1 - dist / 170) * 0.045;
            ctx.strokeStyle = `rgba(88, 205, 255, ${lineAlpha.toFixed(4)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Update & draw drifting code tokens
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -24) {
          p.y = height + 24;
          p.x = Math.random() * width;
        }
        if (p.x < -40) p.x = width + 40;
        if (p.x > width + 40) p.x = -40;

        ctx.font = `500 ${p.size}px "JetBrains Mono", "Fira Code", Menlo, Consolas, monospace`;
        ctx.fillStyle = `rgba(148, 210, 255, ${p.alpha.toFixed(3)})`;
        ctx.fillText(p.text, p.x, p.y);
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
};

export default CodingBackground;
