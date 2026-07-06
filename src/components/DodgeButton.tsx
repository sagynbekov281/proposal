import { useRef, useState, useCallback, useLayoutEffect, useEffect } from "react";
import { createPortal } from "react-dom";

interface DodgeButtonProps {
  labels: string[];
  className?: string;
  /** Меняй это значение (например, индекс вопроса), чтобы кнопка сама сделала пару прыжков */
  autoDodgeTrigger?: number | string;
}

const EDGE_MARGIN = 16;
const AUTO_DODGE_COUNT = 3; // сколько раз прыгнет сама при смене вопроса
const AUTO_DODGE_INTERVAL = 450; // мс между авто-прыжками

export default function DodgeButton({
  labels,
  className = "",
  autoDodgeTrigger,
}: DodgeButtonProps) {
  const placeholderRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [labelIndex, setLabelIndex] = useState(0);
  const [dodgeCount, setDodgeCount] = useState(0);

  // Ставим кнопку на её "родное" место при первом рендере
  useLayoutEffect(() => {
    const placeholder = placeholderRef.current;
    if (!placeholder) return;
    const rect = placeholder.getBoundingClientRect();
    setPos({ x: rect.left, y: rect.top });

    const raf = requestAnimationFrame(() => {
      const r2 = placeholder.getBoundingClientRect();
      setPos((prev) =>
        prev && prev.x === rect.left && prev.y === rect.top
          ? { x: r2.left, y: r2.top }
          : prev
      );
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const dodge = useCallback(() => {
    const btn = btnRef.current;
    if (!btn) return;

    const bRect = btn.getBoundingClientRect();
    const maxX = Math.max(window.innerWidth - bRect.width - EDGE_MARGIN * 2, 0);
    const maxY = Math.max(window.innerHeight - bRect.height - EDGE_MARGIN * 2, 0);

    const nextX = EDGE_MARGIN + Math.random() * maxX;
    const nextY = EDGE_MARGIN + Math.random() * maxY;

    setPos({ x: nextX, y: nextY });
    setLabelIndex((i) => (i + 1) % labels.length);
    setDodgeCount((c) => c + 1);
  }, [labels.length]);

  // Автоматические прыжки при смене вопроса (пропускаем самый первый рендер)
  const isFirstRun = useRef(true);
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    if (autoDodgeTrigger === undefined) return;

    let cancelled = false;
    let i = 0;
    const runNext = () => {
      if (cancelled || i >= AUTO_DODGE_COUNT) return;
      dodge();
      i += 1;
      setTimeout(runNext, AUTO_DODGE_INTERVAL);
    };
    const startDelay = setTimeout(runNext, 200);

    return () => {
      cancelled = true;
      clearTimeout(startDelay);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoDodgeTrigger]);

  const button = (
    <button
      ref={btnRef}
      type="button"
      style={{
        position: "fixed",
        left: pos ? `${pos.x}px` : "-9999px",
        top: pos ? `${pos.y}px` : "-9999px",
        transition:
          "left 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)",
        zIndex: 9999,
      }}
      className="select-none rounded-full border border-white/15 bg-velvet-light px-6 py-3 font-body text-sm font-medium text-ash shadow-md hover:bg-velvet-light active:scale-95 cursor-pointer whitespace-nowrap"
      onMouseEnter={dodge}
      onTouchStart={(e) => {
        e.preventDefault();
        dodge();
      }}
      onClick={(e) => {
        e.preventDefault();
        dodge();
      }}
      aria-label="Кнопка отказа уклоняется — этот вариант недоступен"
    >
      {labels[labelIndex % labels.length]}
      {dodgeCount > 5 && " 🙈"}
    </button>
  );

  return (
    <>
      {/* Невидимый плейсхолдер — резервирует место в исходной вёрстке */}
      <div
        ref={placeholderRef}
        className={`inline-block h-12 w-40 ${className}`}
        style={{ visibility: "hidden" }}
        aria-hidden="true"
      />
      {createPortal(button, document.body)}
    </>
  );
}