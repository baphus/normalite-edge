import React from 'react';
import { cn } from '@/lib/utils';

interface SectionLabelProps {
    children: React.ReactNode;
    action?: React.ReactNode;
    className?: string;
}

/** Section header for dashboard panels. */
export const SectionLabel: React.FC<SectionLabelProps> = ({ children, action, className }) => (
    <div className={cn('mb-2 flex items-center justify-between gap-3', className)}>
        <p className="text-[13px] font-semibold text-flow-ink">
            {children}
        </p>
        {action}
    </div>
);

export default SectionLabel;
