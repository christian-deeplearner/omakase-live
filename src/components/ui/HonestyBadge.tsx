import { commandContent } from '@/content/command';
import { Badge } from './Badge';

export interface HonestyBadgeProps {
  className?: string;
}

/** The "LIVE · FAKE DATA" honesty marker for the operator console. */
export function HonestyBadge({ className }: HonestyBadgeProps) {
  return (
    <Badge tone="live" className={className}>
      {commandContent.honestyBadge}
    </Badge>
  );
}
