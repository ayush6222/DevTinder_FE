import { useState, useRef, useImperativeHandle, forwardRef, memo, useCallback } from "react";

const SWIPE_THRESHOLD = 80;
const ROTATION_FACTOR = 0.12;

/**
 * Drag-to-swipe card.
 * - forwardRef exposes `swipe(direction)` for button-triggered swipes.
 * - memo prevents re-renders when parent re-renders with the same props.
 * - useCallback on event handlers avoids recreating them on each render.
 */
const SwipeCard = memo(
  forwardRef(function SwipeCard({ children, onSwipeLeft, onSwipeRight, style }, ref) {
    const [offset, setOffset]   = useState({ x: 0, y: 0 });
    const [dragging, setDragging] = useState(false);
    const [gone, setGone]       = useState(false);

    const startRef         = useRef({ x: 0, y: 0 });
    const cardRef          = useRef(null);
    const currentOffset    = useRef({ x: 0, y: 0 });

    const flyOff = useCallback(
      (direction, currentY = 0) => {
        if (gone) return;
        const flyX =
          direction === "right"
            ? window.innerWidth + 300
            : -(window.innerWidth + 300);
        setGone(true);
        setOffset({ x: flyX, y: currentY - 30 });
        setTimeout(() => {
          if (direction === "right") onSwipeRight?.();
          else onSwipeLeft?.();
        }, 320);
      },
      [gone, onSwipeLeft, onSwipeRight]
    );

    useImperativeHandle(ref, () => ({
      swipe(direction) {
        flyOff(direction, currentOffset.current.y);
      },
    }), [flyOff]);

    const onPointerDown = useCallback(
      (e) => {
        if (gone) return;
        setDragging(true);
        startRef.current = { x: e.clientX, y: e.clientY };
        cardRef.current?.setPointerCapture(e.pointerId);
      },
      [gone]
    );

    const onPointerMove = useCallback(
      (e) => {
        if (!dragging || gone) return;
        const dx = e.clientX - startRef.current.x;
        const dy = e.clientY - startRef.current.y;
        currentOffset.current = { x: dx, y: dy };
        setOffset({ x: dx, y: dy });
      },
      [dragging, gone]
    );

    const onPointerUp = useCallback(() => {
      if (!dragging || gone) return;
      setDragging(false);
      const { x, y } = currentOffset.current;
      if (x > SWIPE_THRESHOLD) {
        flyOff("right", y);
      } else if (x < -SWIPE_THRESHOLD) {
        flyOff("left", y);
      } else {
        setOffset({ x: 0, y: 0 });
        currentOffset.current = { x: 0, y: 0 };
      }
    }, [dragging, gone, flyOff]);

    const rotation    = offset.x * ROTATION_FACTOR;
    const likeOpacity = Math.min(1, Math.max(0,  offset.x / SWIPE_THRESHOLD));
    const nopeOpacity = Math.min(1, Math.max(0, -offset.x / SWIPE_THRESHOLD));

    return (
      <div
        ref={cardRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label="Developer card — drag left to pass, right to like"
        role="article"
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`,
          transition: dragging ? "none" : "transform 0.35s cubic-bezier(0.25,0.46,0.45,0.94)",
          cursor: dragging ? "grabbing" : "grab",
          touchAction: "none",
          userSelect: "none",
          position: "absolute",
          inset: 0,
          willChange: "transform",
          ...style,
        }}
      >
        {/* LIKE indicator */}
        <div
          className="absolute top-7 left-5 z-20 pointer-events-none rotate-[-22deg]"
          style={{ opacity: likeOpacity }}
          aria-hidden="true"
        >
          <div className="border-4 border-success rounded-xl px-3 py-1">
            <span className="text-success font-black text-2xl tracking-widest">LIKE</span>
          </div>
        </div>

        {/* NOPE indicator */}
        <div
          className="absolute top-7 right-5 z-20 pointer-events-none rotate-[22deg]"
          style={{ opacity: nopeOpacity }}
          aria-hidden="true"
        >
          <div className="border-4 border-error rounded-xl px-3 py-1">
            <span className="text-error font-black text-2xl tracking-widest">NOPE</span>
          </div>
        </div>

        {children}
      </div>
    );
  })
);

export default SwipeCard;
