import { urgencyLabel, urgencyColor } from '../../lib/urgency';

interface UrgencyIndicatorProps {
  score: number;
}

export default function UrgencyIndicator({ score }: UrgencyIndicatorProps) {
  const label = urgencyLabel(score);
  const color = urgencyColor(score);

  return (
    <span className={`text-xs font-semibold ${color}`}>
      {label} ({score})
    </span>
  );
}
