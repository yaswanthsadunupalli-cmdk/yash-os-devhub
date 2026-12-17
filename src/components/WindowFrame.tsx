import { useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { APPS } from '../data/seedData';
import type { AppId, WindowGeometry, WindowState } from '../types/os';
import { AppIcon } from './AppIcon';

interface WindowFrameProps {
  windowState: WindowState;
  isActive: boolean;
  desktopBounds: { width: number; height: number };
  onFocus: (id: AppId) => void;
  onClose: (id: AppId) => void;
  onMinimize: (id: AppId) => void;
  onToggleMaximize: (id: AppId) => void;
  onUpdateGeometry: (id: AppId, geometry: WindowGeometry) => void;
  children: ReactNode;
}

const MIN_WIDTH = 560;
const MIN_HEIGHT = 400;

export function WindowFrame({
  windowState,
  isActive,
  desktopBounds,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onUpdateGeometry,
  children,
}: WindowFrameProps) {
  const { id, isMaximized, zIndex, geometry } = windowState;
  const appMeta = APPS.find((a) => a.id === id) ?? APPS[0];

  const dragOriginRef = useRef<{
    pointerX: number;
    pointerY: number;
    winX: number;
    winY: number;
  } | null>(null);

  const resizeOriginRef = useRef<{
    pointerX: number;
    pointerY: number;
    width: number;
    height: number;
  } | null>(null);

  // Clamp floating window geometry safely inside desktop area
  const safeWidth = Math.min(geometry.width, Math.max(320, desktopBounds.width - 24));
  const safeHeight = Math.min(geometry.height, Math.max(320, desktopBounds.height - 20));
  const maxX = Math.max(12, desktopBounds.width - safeWidth - 12);
  const maxY = Math.max(10, desktopBounds.height - safeHeight - 12);
  const safeX = Math.min(Math.max(12, geometry.x), maxX);
  const safeY = Math.min(Math.max(10, geometry.y), maxY);

  const targetBox = isMaximized
    ? {
        x: 12,
        y: 10,
        width: Math.max(320, desktopBounds.width - 24),
        height: Math.max(320, desktopBounds.height - 22),
      }
    : {
        x: safeX,
        y: safeY,
        width: safeWidth,
        height: safeHeight,
      };

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMaximized) return;
    if ((e.target as HTMLElement).closest('button')) return;

    onFocus(id);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      winX: safeX,
      winY: safeY,
    };
  };

  const handleTitlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = dragOriginRef.current;
    if (!origin) return;

    const nextX = Math.min(
      Math.max(12, origin.winX + (e.clientX - origin.pointerX)),
      Math.max(12, desktopBounds.width - safeWidth - 12)
    );
    const nextY = Math.min(
      Math.max(10, origin.winY + (e.clientY - origin.pointerY)),
      Math.max(10, desktopBounds.height - safeHeight - 12)
    );

    onUpdateGeometry(id, {
      ...geometry,
      x: Math.round(nextX),
      y: Math.round(nextY),
    });
  };

  const handleTitlePointerUp = () => {
    dragOriginRef.current = null;
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isMaximized) return;
    e.stopPropagation();
    onFocus(id);
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeOriginRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      width: safeWidth,
      height: safeHeight,
    };
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const origin = resizeOriginRef.current;
    if (!origin) return;

    const maxAllowedW = Math.max(MIN_WIDTH, desktopBounds.width - safeX - 12);
    const maxAllowedH = Math.max(MIN_HEIGHT, desktopBounds.height - safeY - 12);

    const nextW = Math.min(
      Math.max(Math.min(MIN_WIDTH, maxAllowedW), origin.width + (e.clientX - origin.pointerX)),
      maxAllowedW
    );
    const nextH = Math.min(
      Math.max(Math.min(MIN_HEIGHT, maxAllowedH), origin.height + (e.clientY - origin.pointerY)),
      maxAllowedH
    );

    onUpdateGeometry(id, {
      ...geometry,
      x: safeX,
      y: safeY,
      width: Math.round(nextW),
      height: Math.round(nextH),
    });
  };

  const handleResizePointerUp = () => {
    resizeOriginRef.current = null;
  };

  return (
    <motion.section
      aria-label={`${appMeta.name} window`}
      style={{ zIndex }}
      initial={{
        opacity: 0,
        scale: 0.94,
        x: targetBox.x,
        y: targetBox.y + 18,
        width: targetBox.width,
        height: targetBox.height,
      }}
      animate={{
        opacity: 1,
        scale: 1,
        x: targetBox.x,
        y: targetBox.y,
        width: targetBox.width,
        height: targetBox.height,
      }}
      exit={{
        opacity: 0,
        scale: 0.9,
        y: targetBox.y + 32,
        transition: { duration: 0.18, ease: 'easeInOut' },
      }}
      transition={{
        type: 'spring',
        stiffness: 360,
        damping: 32,
        mass: 0.85,
      }}
      onPointerDown={() => {
        if (!isActive) onFocus(id);
      }}
      className={`absolute top-0 left-0 flex flex-col overflow-hidden rounded-2xl border backdrop-blur-xl transition-shadow duration-200 ${
        isActive
          ? 'border-white/20 bg-slate-900/65 shadow-[0_32px_90px_-18px_rgba(0,0,0,0.85)] ring-1 ring-white/10'
          : 'border-white/12 bg-slate-900/48 shadow-[0_20px_50px_-18px_rgba(0,0,0,0.65)]'
      }`}
    >
      {/* Window Title Bar */}
      <div
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onPointerCancel={handleTitlePointerUp}
        onDoubleClick={() => onToggleMaximize(id)}
        className={`flex h-11 shrink-0 select-none items-center justify-between border-b border-white/10 px-4 ${
          isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        } bg-white/[0.04]`}
      >
        {/* Traffic Light Dots */}
        <div className="group/lights flex items-center gap-2">
          <button
            type="button"
            onClick={() => onClose(id)}
            aria-label={`Close ${appMeta.name}`}
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#ff5f57] text-[#4c0002] shadow-inner transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover/lights:opacity-100" strokeWidth={2.8} />
          </button>
          <button
            type="button"
            onClick={() => onMinimize(id)}
            aria-label={`Minimize ${appMeta.name}`}
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#febc2e] text-[#5c3d00] shadow-inner transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-white"
          >
            <Minus className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover/lights:opacity-100" strokeWidth={2.8} />
          </button>
          <button
            type="button"
            onClick={() => onToggleMaximize(id)}
            aria-label={isMaximized ? `Restore ${appMeta.name}` : `Maximize ${appMeta.name}`}
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#28c840] text-[#053b0c] shadow-inner transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-white"
          >
            {isMaximized ? (
              <Minimize2 className="h-2 w-2 opacity-0 transition-opacity group-hover/lights:opacity-100" strokeWidth={2.8} />
            ) : (
              <Maximize2 className="h-2 w-2 opacity-0 transition-opacity group-hover/lights:opacity-100" strokeWidth={2.8} />
            )}
          </button>
        </div>

        {/* Window Title */}
        <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br ${appMeta.accentGradient} text-white shadow-sm`}
          >
            <AppIcon id={id} className="h-3 w-3" />
          </span>
          <span className="font-semibold tracking-tight text-white">{appMeta.name}</span>
          <span className="hidden text-slate-400 sm:inline">· {appMeta.subtitle}</span>
        </div>

        {/* Right Window Action */}
        <div className="flex w-14 justify-end">
          <button
            type="button"
            onClick={() => onToggleMaximize(id)}
            className="rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            {isMaximized ? 'Restore' : 'Expand'}
          </button>
        </div>
      </div>

      {/* App Content */}
      <div className="yash-scroll min-h-0 flex-1 overflow-y-auto">{children}</div>

      {/* Bottom-Right Resize Grip */}
      {!isMaximized && (
        <button
          type="button"
          aria-label={`Resize ${appMeta.name} window`}
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerUp}
          onPointerCancel={handleResizePointerUp}
          className="absolute right-1.5 bottom-1.5 z-20 flex h-4 w-4 cursor-nwse-resize items-end justify-end rounded p-0.5 text-white/30 transition hover:text-white/70"
        >
          <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 fill-none stroke-current" strokeWidth="1.6">
            <path d="M11 5L5 11M11 9L9 11" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </motion.section>
  );
}
