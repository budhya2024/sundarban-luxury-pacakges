"use client";

import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  swayAmplitude: number;
  swayFrequency: number;
  swayPhase: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  isCrystal: boolean;
}

/**
 * Renders a GPU-friendly, pointer-transparent canvas snowfall overlay
 * with subtle ice-blue contrast so flakes remain visible on both dark
 * hero/footer areas and light content backgrounds.
 */
export function SnowfallEffect() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationFrameId = 0;
    let lastTimestamp = performance.now();

    const getFlakeCount = (viewportWidth: number) => {
      if (viewportWidth < 640) return 36;
      if (viewportWidth < 1024) return 56;
      return 80;
    };

    const createFlake = (startFromTop = false): Snowflake => {
      const radius = 1.6 + Math.random() * 3.4;
      const isLarge = radius > 3.5;

      return {
        x: Math.random() * width,
        y: startFromTop ? -radius * 3 : Math.random() * height,
        radius,
        speedY: 22 + radius * 11 + Math.random() * 14,
        speedX: (Math.random() - 0.5) * 10,
        swayAmplitude: 8 + Math.random() * 18,
        swayFrequency: 0.4 + Math.random() * 0.8,
        swayPhase: Math.random() * Math.PI * 2,
        opacity: 0.45 + Math.random() * 0.45,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.8,
        isCrystal: isLarge && Math.random() < 0.45,
      };
    };

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    let flakes: Snowflake[] = Array.from(
      { length: getFlakeCount(width) },
      () => createFlake(false)
    );

    const drawCrystal = (flake: Snowflake) => {
      ctx.save();
      ctx.translate(flake.x, flake.y);
      ctx.rotate(flake.rotation);

      const armLength = flake.radius * 1.45;
      ctx.strokeStyle = `rgba(255, 255, 255, ${flake.opacity})`;
      ctx.shadowColor = `rgba(56, 189, 248, ${flake.opacity * 0.65})`;
      ctx.shadowBlur = 4;
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";

      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -armLength);

        const branchY = -armLength * 0.6;
        const branchLen = armLength * 0.32;
        ctx.moveTo(0, branchY);
        ctx.lineTo(-branchLen * 0.65, branchY - branchLen * 0.65);
        ctx.moveTo(0, branchY);
        ctx.lineTo(branchLen * 0.65, branchY - branchLen * 0.65);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawDotFlake = (flake: Snowflake) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
      ctx.shadowColor = `rgba(56, 189, 248, ${flake.opacity * 0.55})`;
      ctx.shadowBlur = 5;
      ctx.fill();

      // Subtle cool rim gives visibility over light page sections.
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = `rgba(148, 163, 184, ${flake.opacity * 0.28})`;
      ctx.stroke();
      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;
      const elapsedSeconds = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i];
        const horizontalSway =
          Math.cos(elapsedSeconds * flake.swayFrequency + flake.swayPhase) *
          flake.swayAmplitude *
          dt;

        flake.y += flake.speedY * dt;
        flake.x += flake.speedX * dt + horizontalSway;
        flake.rotation += flake.rotationSpeed * dt;

        if (flake.x > width + flake.radius * 4) {
          flake.x = -flake.radius * 4;
        } else if (flake.x < -flake.radius * 4) {
          flake.x = width + flake.radius * 4;
        }

        if (flake.y > height + flake.radius * 4) {
          flakes[i] = createFlake(true);
        }

        if (flakes[i].isCrystal) {
          drawCrystal(flakes[i]);
        } else {
          drawDotFlake(flakes[i]);
        }
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    const handleResize = () => {
      resizeCanvas();
      const targetCount = getFlakeCount(width);
      if (flakes.length < targetCount) {
        flakes = flakes.concat(
          Array.from({ length: targetCount - flakes.length }, () =>
            createFlake(false)
          )
        );
      } else if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount);
      }
    };

    window.addEventListener("resize", handleResize);
    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none select-none"
    />
  );
}
