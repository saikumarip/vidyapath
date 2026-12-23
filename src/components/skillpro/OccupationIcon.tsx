import {
  Briefcase,
  Car,
  ChefHat,
  Cog,
  Cpu,
  Droplets,
  Flame,
  Hammer,
  HardHat,
  HeartHandshake,
  Home,
  Scissors,
  ShoppingBag,
  Sparkles,
  Sprout,
  Wrench,
  Zap,
} from 'lucide-react';

export function OccupationIcon({ occupation, className = 'w-5 h-5' }: { occupation?: string; className?: string }) {
  const key = (occupation || '').trim().toLowerCase();
  if (key.includes('electr')) return <Zap className={className} aria-hidden="true" />;
  if (key.includes('plumb')) return <Droplets className={className} aria-hidden="true" />;
  if (key.includes('carpent')) return <Hammer className={className} aria-hidden="true" />;
  if (key.includes('mechan')) return <Wrench className={className} aria-hidden="true" />;
  if (key.includes('weld')) return <Flame className={className} aria-hidden="true" />;
  if (key.includes('computer')) return <Cpu className={className} aria-hidden="true" />;
  if (key.includes('machine')) return <Cog className={className} aria-hidden="true" />;
  if (key.includes('construct') || key.includes('mason')) return <HardHat className={className} aria-hidden="true" />;
  if (key.includes('tailor')) return <Scissors className={className} aria-hidden="true" />;
  if (key.includes('cook')) return <ChefHat className={className} aria-hidden="true" />;
  if (key.includes('farm')) return <Sprout className={className} aria-hidden="true" />;
  if (key.includes('driv')) return <Car className={className} aria-hidden="true" />;
  if (key.includes('housekeep') || key.includes('clean')) return <Home className={className} aria-hidden="true" />;
  if (key.includes('beaut')) return <Sparkles className={className} aria-hidden="true" />;
  if (key.includes('sales')) return <ShoppingBag className={className} aria-hidden="true" />;
  if (key.includes('care')) return <HeartHandshake className={className} aria-hidden="true" />;
  if (key.includes('office')) return <Briefcase className={className} aria-hidden="true" />;
  return <Briefcase className={className} aria-hidden="true" />;
}
