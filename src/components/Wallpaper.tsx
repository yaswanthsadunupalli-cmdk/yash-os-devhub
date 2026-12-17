import type { WallpaperId } from '../types/os';

interface WallpaperProps {
  preset: WallpaperId;
}

const PRESETS: Record<
  WallpaperId,
  {
    base: string;
    orb1: string;
    orb2: string;
    orb3: string;
    ribbon: string;
  }
> = {
  sequoia: {
    base: 'from-[#060913] via-[#0b1324] to-[#080c16]',
    orb1: 'bg-teal-500/20',
    orb2: 'bg-indigo-600/22',
    orb3: 'bg-emerald-500/15',
    ribbon: 'from-sky-400/12 via-teal-300/6 to-indigo-500/10',
  },
  aurora: {
    base: 'from-[#070812] via-[#101329] to-[#090d16]',
    orb1: 'bg-violet-500/22',
    orb2: 'bg-cyan-500/18',
    orb3: 'bg-fuchsia-500/14',
    ribbon: 'from-violet-400/12 via-fuchsia-300/6 to-cyan-400/10',
  },
  obsidian: {
    base: 'from-[#050608] via-[#0c1018] to-[#05070b]',
    orb1: 'bg-slate-400/14',
    orb2: 'bg-amber-500/12',
    orb3: 'bg-sky-500/12',
    ribbon: 'from-slate-300/10 via-amber-400/5 to-sky-400/8',
  },
};

export function Wallpaper({ preset }: WallpaperProps) {
  const palette = PRESETS[preset];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br ${palette.base}`}
    >
      {/* Layered Sequoia-inspired organic light fields */}
      <div
        className={`ambient-orb-slow absolute -top-[18%] -left-[10%] h-[58vw] w-[58vw] max-h-[760px] max-w-[760px] rounded-full blur-[120px] ${palette.orb1}`}
      />
      <div
        className={`ambient-orb-reverse absolute -right-[12%] -bottom-[20%] h-[62vw] w-[62vw] max-h-[820px] max-w-[820px] rounded-full blur-[130px] ${palette.orb2}`}
      />
      <div
        className={`ambient-orb-slow absolute top-[28%] left-[34%] h-[38vw] w-[38vw] max-h-[520px] max-w-[520px] rounded-full blur-[140px] ${palette.orb3}`}
      />

      {/* Abstract sweeping glass ridge */}
      <div
        className={`absolute inset-x-[-20%] top-[16%] h-[420px] -rotate-12 rounded-[100%] bg-gradient-to-r ${palette.ribbon} blur-3xl`}
      />

      {/* Subtle architectural coordinate grid */}
      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.8) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Soft vignette for depth & window legibility */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(3,6,14,0.65)_100%)]" />
    </div>
  );
}
