import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Logo + wordmark lockup: "NORMALITE EDGE" over its tagline, as in the brand sheet.
 * `compact` fits the 264px sidebar and narrow auth card headers.
 */
const BrandLockup: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
    <>
        <img
            src="/NormaliteEdgeLogo.svg"
            alt=""
            width={compact ? 32 : 38}
            height={compact ? 32 : 38}
            className={compact ? 'size-8 shrink-0' : 'size-[30px] shrink-0 min-[560px]:size-[38px]'}
        />
        <span className="flex min-w-0 flex-col">
            <span
                className={cn(
                    'whitespace-nowrap font-lexend font-semibold uppercase leading-none tracking-[-0.012em] text-primary',
                    compact ? 'text-[18px]' : 'text-[14px] min-[560px]:text-[20px]',
                )}
            >
                Normalite EDGE
            </span>
            <span
                className={cn(
                    'mt-[3px] whitespace-nowrap font-lexend font-medium leading-none tracking-[-0.01em] text-primary',
                    compact
                        ? 'text-[9px]'
                        : 'hidden text-[8.5px] min-[420px]:block min-[560px]:text-[11px]',
                )}
            >
                Everyday Digital Guide to Excellence
            </span>
        </span>
    </>
);

export default BrandLockup;
