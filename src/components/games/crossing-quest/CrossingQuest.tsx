"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CrossingQuestEngine, type Direction } from "./engine";
import { GameSound } from "./sound";
import styles from "./CrossingQuest.module.css";

export default function CrossingQuest({ onClose }: { onClose: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<CrossingQuestEngine | null>(null);
  const soundRef = useRef<GameSound | null>(null);

  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [paused, setPaused] = useState(false);
  const [over, setOver] = useState(false);
  const [muted, setMuted] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  // ---- boot engine (once) ----
  useEffect(() => {
        const host = hostRef.current;
    if (!host) return;
    const sound = new GameSound();
    soundRef.current = sound;

        const engine = new CrossingQuestEngine(host, {
              onScore: setScore,
      onHop: () => sound.play("hop"),
      onMilestone: () => sound.play("milestone"),
      onGameOver: (s, b) => {
        setScore(s);
        setBest(b);
        setOver(true);
        sound.play("hit");
      },
    });
    engineRef.current = engine;
    setBest(engine.readBest());

    const ro = new ResizeObserver(() => engine.resize());
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.2 }
    );
    io.observe(host);

    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onVisibility);

    // swipe
    let start: { x: number; y: number } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!start || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - start.x;
      const dy = e.changedTouches[0].clientY - start.y;
      start = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
      engine.move(
        Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "backward" : "forward"
      );
    };
        host.addEventListener("touchstart", onTouchStart, { passive: true });
    host.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onVisibility);
            host.removeEventListener("touchstart", onTouchStart);
      host.removeEventListener("touchend", onTouchEnd);  
          engine.dispose();
      sound.dispose();
      engineRef.current = null;
      soundRef.current = null;
    };
  }, []);

  // ---- single source of truth for "should the GPU run?" ----
  const active = inView && pageVisible && !paused && !over;

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (active) engine.start();
    else engine.stop();
  }, [active]);

  // ---- keyboard only while active (never hijacks page scroll otherwise) ----
  useEffect(() => {
    if (!active) return;
    const map: Record<string, Direction> = {
      w: "forward", s: "backward", a: "left", d: "right",
      ArrowUp: "forward", ArrowDown: "backward", ArrowLeft: "left", ArrowRight: "right",
    };
    const onKey = (e: KeyboardEvent) => {
      const dir = map[e.key] ?? map[e.key.toLowerCase()];
      if (dir) {
        e.preventDefault();
        if (!e.repeat) engineRef.current?.move(dir);
        return;
      }
      if (e.key === " " || e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPaused((p) => !p);
        soundRef.current?.play("ui");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  const press = useCallback((dir: Direction) => engineRef.current?.move(dir), []);

  const restart = useCallback(() => {
    soundRef.current?.play("start");
    engineRef.current?.restart();
    setOver(false);
    setPaused(false);
    setScore(0);
    setBest(engineRef.current?.readBest() ?? 0);
  }, []);

  const toggleMute = () => {
    setMuted((m) => {
      const next = !m;
      if (soundRef.current) soundRef.current.enabled = !next;
      if (!next) soundRef.current?.play("ui");
      return next;
    });
  };

  return (
    <div ref={hostRef} className={styles.shell}>

      <header className={styles.hud}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>🐥</div>
          <div>
            <strong>CROSSING QUEST</strong>
            <small>ENDLESS ROAD ADVENTURE</small>
          </div>
        </div>
        <div className={styles.hudRight}>
          <div className={styles.scoreCard}><small>SCORE</small><span>{score}</span></div>
          <div className={styles.scoreCard}><small>BEST</small><span>{best}</span></div>
          <button type="button" className={styles.iconBtn} onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
            {muted ? "🔇" : "🔊"}
          </button>
          <button
            type="button"
            className={styles.pauseBtn}
            disabled={over}
            onClick={() => { setPaused((p) => !p); soundRef.current?.play("ui"); }}
          >
            {paused ? "▶ Resume" : "Ⅱ Pause"}
          </button>
        </div>
      </header>

      <div className={styles.instructions}>ARROW KEYS / WASD · SWIPE TO MOVE</div>

      <nav className={styles.controls} aria-label="Movement controls">
        <div className={styles.dpad}>
          <button type="button" className={styles.forward} onPointerDown={() => press("forward")} aria-label="Forward">▲</button>
          <button type="button" className={styles.left} onPointerDown={() => press("left")} aria-label="Left">◀</button>
          <button type="button" className={styles.backward} onPointerDown={() => press("backward")} aria-label="Backward">▼</button>
          <button type="button" className={styles.right} onPointerDown={() => press("right")} aria-label="Right">▶</button>
        </div>
      </nav>

      <div className={`${styles.overlay} ${paused && !over ? styles.visible : ""}`}>
        <div className={styles.dialog}>
          <span className={styles.eyebrow}>TAKE A BREAK</span>
          <h2>Paused</h2>
          <p>Rendering is fully stopped — zero GPU usage.</p>
          <div className={styles.actions}>
            <button type="button" className={styles.primaryBtn} onClick={() => { setPaused(false); soundRef.current?.play("ui"); }}>▶ Resume</button>
            <button type="button" className={styles.ghostBtn} onClick={onClose}>Exit</button>
          </div>
        </div>
      </div>

      <div className={`${styles.overlay} ${over ? styles.visible : ""}`} role="dialog" aria-modal="true">
        <div className={styles.dialog}>
          <span className={styles.eyebrow}>YOUR JOURNEY ENDS HERE</span>
          <h2>Game Over!</h2>
          <div className={styles.medal}>🏆</div>
          <p>You crossed <strong>{score}</strong> rows</p>
          <p className={styles.hint}>One more run? You&apos;ve got this.</p>
          <div className={styles.actions}>
            <button type="button" className={styles.primaryBtn} onClick={restart}>↻ Play Again</button>
            <button type="button" className={styles.ghostBtn} onClick={onClose}>Exit</button>
          </div>
        </div>
      </div>

      <footer className={styles.foot}>DODGE THE TRAFFIC • BEAT YOUR BEST</footer>
    </div>
  );
}