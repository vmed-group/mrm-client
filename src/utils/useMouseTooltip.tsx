// useMouseTooltip.tsx
import { useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  content: React.ReactNode;
}

export function useMouseTooltip() {
  const [tooltip, setTooltip] = useState<TooltipState>({
    visible: false,
    x: 0,
    y: 0,
    content: null,
  });
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((e: React.MouseEvent, content: React.ReactNode) => {
    if (hideTimer.current) clearTimeout(hideTimer.current); // ← thêm check null
    setTooltip({ visible: true, x: e.clientX, y: e.clientY, content });
  }, []);

  const move = useCallback((e: React.MouseEvent) => {
    setTooltip((prev) =>
      prev.visible ? { ...prev, x: e.clientX, y: e.clientY } : prev,
    );
  }, []);

  const hide = useCallback(() => {
    hideTimer.current = setTimeout(() => {
      setTooltip((prev) => ({ ...prev, visible: false }));
      hideTimer.current = null; // ← reset về null sau khi chạy xong
    }, 80);
  }, []);

  const TooltipPortal = useCallback(() => {
    if (!tooltip.visible || !tooltip.content) return null;

    const OFFSET_X = 14;
    const OFFSET_Y = 18;

    // Tránh bị tràn ra ngoài viewport bên phải / dưới
    const left =
      tooltip.x + OFFSET_X + 280 > window.innerWidth
        ? tooltip.x - 280 - OFFSET_X
        : tooltip.x + OFFSET_X;

    const top =
      tooltip.y + OFFSET_Y + 160 > window.innerHeight
        ? tooltip.y - 160
        : tooltip.y + OFFSET_Y;

    return createPortal(
      <div
        style={{
          position: "fixed",
          left,
          top,
          zIndex: 9999,
          pointerEvents: "none",
          background: "rgba(0,0,0,0.82)",
          color: "#fff",
          borderRadius: 7,
          padding: "8px 12px",
          fontSize: 13,
          lineHeight: 1.7,
          maxWidth: 280,
          boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
          transition: "opacity 0.1s",
          opacity: tooltip.visible ? 1 : 0,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {tooltip.content}
      </div>,
      document.body,
    );
  }, [tooltip]);

  return { show, move, hide, TooltipPortal };
}
