import { useState, useEffect } from 'react';
import { churchService } from '../services/churchService';
import { DonationGoal as DonationGoalType } from '../types';
import { motion } from 'motion/react';

export function DonationGoal() {
  const [goal, setGoal] = useState<DonationGoalType | null>(null);

  useEffect(() => {
    churchService.getDonationGoal().then(setGoal);
  }, []);

  if (!goal) return null;

  const percentage = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);

  return (
    <div className="bg-stone-50 border border-stone-100 p-8 md:p-10 rounded-[40px] space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-sm uppercase font-bold tracking-widest text-stone-500 mb-1">{goal.title}</h3>
          <p className="text-3xl font-bold tracking-tighter">
            ${goal.currentAmount.toLocaleString()} <span className="text-stone-400 text-lg">/ ${goal.targetAmount.toLocaleString()}</span>
          </p>
        </div>
        <span className="text-lg font-bold text-stone-900">{Math.round(percentage)}%</span>
      </div>
      <div className="w-full bg-stone-200 rounded-full h-3 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className="bg-stone-900 h-full rounded-full"
        />
      </div>
    </div>
  );
}
