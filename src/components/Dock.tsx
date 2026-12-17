import { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { APPS, type AppMeta } from '../data/seedData';
import type { AppId, WindowState } from '../types/os';
import { AppIcon } from './AppIcon';

interface DockProps {
  windows: Record<AppId, WindowState>;
  activeAppId: AppId;
  onSelectApp: (id: AppId) => void;
}

interface DockIconItemProps {
  app: AppMeta;
  mouseX: MotionValue<number>;
  isOpen: boolean;
  isActive: boolean;
  isMinimized: boolean;
  onSelect: () => void;
}

function DockIconItem({
  app,
  mouseX,
  isOpen,
  isActive,
  isMinimized,
  onSelect,
}: DockIconItemProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-140, 0, 140], [48, 70, 48]);
  const width = useSpring(widthSync, {
    mass: 0.15,
    stiffness: 260,
    damping: 18,
  });

  const yOffsetSync = useTransform(distance, [-140, 0, 140], [0, -10, 0]);
  const y = useSpring(yOffsetSync, {
    mass: 0.15,
    stiffness: 260,
    damping: 18,
  });

  return (
    <div className="relative flex flex-col items-center">
      {hovered && (
        <motion.div
          initial={{ opacity: 0, y: 4, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.14 }}
          className="pointer-events-none absolute -top-11 z-50 whitespace-nowrap rounded-lg border border-white/15 bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-white shadow-xl backdrop-blur-xl"
        >
          {app.name}
          <span className="ml-1.5 text-slate-400">· {app.subtitle}</span>
        </motion.div>
      )}

      <motion.button
        ref={ref}
        type="button"
        style={{ width, height: width, y }}
        onClick={onSelect}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        whileTap={{ scale: 0.92 }}
        aria-label={`Open ${app.name} (${app.subtitle})`}
        className={`group relative flex items-center justify-center rounded-[15px] border bg-gradient-to-br ${app.accentGradient} text-white shadow-lg transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 ${
          isActive
            ? 'border-white/45 ring-2 ring-white/25'
            : 'border-white/25 hover:border-white/40'
        }`}
      >
        {/* Specular glass top highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 top-0.5 h-1/2 rounded-t-[12px] bg-gradient-to-b from-white/35 to-transparent"
        />
        <AppIcon id={app.id} className="relative z-10 h-[48%] w-[48%] drop-shadow-sm" />
      </motion.button>

      {/* macOS running / minimized indicator dot */}
      <span
        aria-hidden="true"
        className={`mt-1.5 h-1.5 rounded-full transition-all duration-200 ${
          isActive
            ? 'w-3.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]'
            : isOpen
              ? isMinimized
                ? 'w-1.5 bg-amber-300/80'
                : 'w-1.5 bg-white/65'
              : 'w-1.5 bg-transparent'
        }`}
      />
    </div>
  );
}

export function Dock({ windows, activeAppId, onSelectApp }: DockProps) {
  const mouseX = useMotionValue(Infinity);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3.5 z-40 flex justify-center px-4">
      <nav
        aria-label="YashOS Application Dock"
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="pointer-events-auto flex items-end gap-3 rounded-2xl border border-white/15 bg-slate-900/55 px-3.5 pt-2.5 pb-2 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
      >
        {APPS.map((app) => {
          const win = windows[app.id];
          return (
            <DockIconItem
              key={app.id}
              app={app}
              mouseX={mouseX}
              isOpen={win.isOpen}
              isMinimized={win.isMinimized}
              isActive={activeAppId === app.id && win.isOpen && !win.isMinimized}
              onSelect={() => onSelectApp(app.id)}
            />
          );
        })}
      </nav>
    </div>
  );
}
