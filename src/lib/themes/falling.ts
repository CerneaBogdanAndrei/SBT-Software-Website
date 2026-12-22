import type { ThemeEffect } from "@/config/themes";

const frameIntervalMs = 32;
const maxPixelRatio = 1.5;

export type Particle = {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
  sway: number;
  alpha: number;
  color: string;
};

export function particleCount(width: number): number {
  if (width < 640) return 14;
  return width < 1024 ? 24 : 36;
}

export function createParticle(
  width: number,
  height: number,
  colors: readonly string[],
  above = false,
  random = Math.random,
): Particle {
  return {
    x: random() * width,
    y: above ? -8 - random() * 30 : random() * height,
    size: 1.4 + random() * 2.4,
    speed: 0.3 + random() * 0.55,
    phase: random() * Math.PI * 2,
    sway: 0.2 + random() * 0.45,
    alpha: 0.5 + random() * 0.35,
    color: colors[Math.floor(random() * colors.length)] ?? "#A3A39E",
  };
}

export function moveParticle(
  particle: Particle,
  steps: number,
  width: number,
  height: number,
  colors: readonly string[],
  random = Math.random,
): Particle {
  const phase = particle.phase + 0.015 * steps;
  const y = particle.y + particle.speed * (0.7 + particle.size / 5) * steps;
  if (y - particle.size * 3 > height) return createParticle(width, height, colors, true, random);
  let x = particle.x + Math.sin(phase) * particle.sway * steps * 0.5;
  if (x < -10) x = width + 10;
  else if (x > width + 10) x = -10;
  return { ...particle, x, y, phase };
}

function drawParticle(context: CanvasRenderingContext2D, effect: ThemeEffect, item: Particle) {
  context.globalAlpha = item.alpha;
  context.fillStyle = item.color;
  if (effect === "snow") {
    context.beginPath();
    context.arc(item.x, item.y, item.size, 0, Math.PI * 2);
    context.fill();
    return;
  }
  context.save();
  context.translate(item.x, item.y);
  context.rotate(item.phase * 2);
  if (effect === "confetti") {
    const width = item.size * 2.6 * Math.abs(Math.cos(item.phase * 1.5)) + 1;
    context.fillRect(-width / 2, -item.size * 1.6, width, item.size * 3.2);
  } else {
    context.beginPath();
    context.ellipse(0, 0, item.size * 2.6, item.size * 1.4, 0, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

export function startFalling(
  canvas: HTMLCanvasElement,
  effect: ThemeEffect,
  colors: readonly string[],
): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => undefined;
  let width = 0;
  let height = 0;
  let particles: Particle[] = [];
  let frame = 0;
  let resizeFrame = 0;
  let last = 0;

  const resize = () => {
    resizeFrame = 0;
    const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = particleCount(width);
    particles = Array.from(
      { length: count },
      (_, index) => particles[index] ?? createParticle(width, height, colors),
    );
  };
  const onResize = () => {
    if (!resizeFrame) resizeFrame = requestAnimationFrame(resize);
  };
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (now - last < frameIntervalMs) return;
    const steps = last ? Math.min((now - last) / 16.7, 4) : 1;
    last = now;
    context.clearRect(0, 0, width, height);
    particles = particles.map((item) => moveParticle(item, steps, width, height, colors));
    for (const item of particles) drawParticle(context, effect, item);
  };

  resize();
  window.addEventListener("resize", onResize, { passive: true });
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(resizeFrame);
    window.removeEventListener("resize", onResize);
    context.clearRect(0, 0, width, height);
  };
}
