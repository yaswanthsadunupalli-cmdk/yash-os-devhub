import {
  CalendarClock,
  Code2,
  GraduationCap,
  Radar,
  StickyNote,
} from 'lucide-react';
import type { AppId } from '../types/os';

interface AppIconProps {
  id: AppId;
  className?: string;
}

export function AppIcon({ id, className = 'w-5 h-5' }: AppIconProps) {
  switch (id) {
    case 'arena':
      return <Code2 className={className} strokeWidth={2.1} />;
    case 'schedule':
      return <CalendarClock className={className} strokeWidth={2.1} />;
    case 'courses':
      return <GraduationCap className={className} strokeWidth={2.1} />;
    case 'radar':
      return <Radar className={className} strokeWidth={2.1} />;
    case 'notes':
      return <StickyNote className={className} strokeWidth={2.1} />;
  }
}
