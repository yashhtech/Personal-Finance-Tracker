import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: number;
  currency: string;
  trend?: number; // e.g. 5.4 for 5.4%
  trendType?: 'positive' | 'negative' | 'neutral';
  subtext?: string;
  gradientFrom?: string;
  gradientTo?: string;
  icon?: React.ReactNode;
}

export const AnimatedCounter: React.FC<{ value: number; currency: string }> = ({ value, currency }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const start = 0;
    const end = value;
    if (start === end) {
      setCount(end);
      return;
    }

    const duration = 1200; // ms
    const range = end - start;
    const startTime = performance.now();
    
    let animationFrameId: number;
    
    const animate = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Easing out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(start + range * ease);
      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    
    animationFrameId = requestAnimationFrame(animate);
    
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [value]);

  // Handle standard currencies safely
  const formatValue = (val: number) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(val);
    } catch {
      return `${currency} ${val.toFixed(2)}`;
    }
  };

  return <span className="font-sans font-bold tabular-nums">{formatValue(count)}</span>;
};

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  currency,
  trend,
  trendType = 'neutral',
  subtext,
  gradientFrom = 'from-brand-500/10',
  gradientTo = 'to-violet-500/10',
  icon
}) => {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="glass-effect-card rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-44 group cursor-pointer border border-light-border dark:border-dark-border"
    >
      {/* Decorative Glow */}
      <div className={`absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br ${gradientFrom} ${gradientTo} rounded-full blur-2xl group-hover:scale-125 transition-transform duration-500 pointer-events-none opacity-40`} />

      <div className="flex justify-between items-start z-10">
        <div>
          <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest">{title}</span>
          <h3 className="text-2xl md:text-3xl font-sans mt-2 tracking-tight">
            <AnimatedCounter value={value} currency={currency} />
          </h3>
        </div>
        <div className="p-3 rounded-2xl bg-neutral-200/40 dark:bg-neutral-800/40 text-brand-500 dark:text-brand-400 group-hover:bg-brand-500 group-hover:text-white transition-all duration-300">
          {icon}
        </div>
      </div>

      <div className="flex items-center justify-between z-10 border-t border-neutral-300/10 pt-4 mt-auto">
        <span className="text-xs text-neutral-500 dark:text-neutral-400">{subtext}</span>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-xl ${
            trendType === 'positive' 
              ? 'text-emerald-600 bg-emerald-500/10 dark:text-emerald-400' 
              : trendType === 'negative' 
                ? 'text-rose-600 bg-rose-500/10 dark:text-rose-400' 
                : 'text-neutral-500 bg-neutral-500/10'
          }`}>
            {trendType === 'positive' ? <ArrowUpRight size={14} /> : trendType === 'negative' ? <ArrowDownRight size={14} /> : null}
            <span>{trend > 0 ? `+${trend.toFixed(1)}%` : `${trend.toFixed(1)}%`}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};
