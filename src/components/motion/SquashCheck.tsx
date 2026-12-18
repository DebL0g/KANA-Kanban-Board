import { Check } from 'lucide-react';
import { useSquash } from '../../utils/motion';

/** Pixel checkbox that squashes and stretches when ticked or unticked. */
export function SquashCheck({ done }: { done: boolean }) {
  const squash = useSquash(done);
  return <span className={`check ${done ? 'check-on' : ''} ${squash}`}>{done && <Check className="h-2.5 w-2.5" strokeWidth={4} />}</span>;
}
