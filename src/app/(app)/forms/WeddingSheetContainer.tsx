'use client';

import { useEffect, useState } from 'react';
import { WeddingSheet } from '@/screens/WeddingSheet';
import type { Goal, GoalBreakdownItem } from '@/lib/types';

interface Props {
  goalId: string;
  onClose: () => void;
}

export function WeddingSheetContainer({ goalId, onClose }: Props) {
  const [goal, setGoal] = useState<Goal | null>(null);
  const [breakdown, setBreakdown] = useState<GoalBreakdownItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/goals/${goalId}?breakdown=1`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setGoal(data.goal ?? null);
          setBreakdown(data.breakdown ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, [goalId]);

  if (loading || !goal) {
    return (
      <div className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm flex items-center justify-center">
        <div className="text-[12px] text-[var(--fg)] font-mono">Loading…</div>
      </div>
    );
  }

  return <WeddingSheet goal={goal} breakdown={breakdown} onClose={onClose} />;
}
