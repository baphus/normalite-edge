import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { subjectLabel } from '@/lib/subjectLabel';
import { cn } from '@/lib/utils';
import type { DailyQuestionState } from './useDailyQuestion';

interface TodayPlanProps {
    daily: DailyQuestionState;
    studyTitle: string;
    studySubtitle: string;
    studyDone: boolean;
    examTitle: string;
    examSubtitle: string;
    examDone: boolean;
    doneCount: number;
    headline: string;
}

/**
 * What to show under "Daily question". The exam's subject is the useful line,
 * but a seeded exam without named sections carries the server's placeholder
 * ("Main section", "General section") — those say nothing, so fall back to the
 * exam title.
 *
 * The row's own check mark already says it's done, so the subtitle never
 * repeats "· done".
 */
const subjectOf = (daily: DailyQuestionState): string | null => {
    const question = daily.question;
    if (!question) return null;
    return subjectLabel(question.subject) ?? (question.examTitle?.trim() || null);
};

const rowClass =
    'press flex min-h-[44px] w-full items-center gap-2.5 py-2 text-left text-white focus-visible:rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary';

const Marker: React.FC<{ done: boolean }> = ({ done }) => {
    if (done) {
        return (
            <span
                aria-hidden="true"
                className="inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-secondary text-[#4A1210]"
            >
                <Check className="h-[13px] w-[13px]" strokeWidth={2.6} />
            </span>
        );
    }
    return (
        <span
            aria-hidden="true"
            className="inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 border-white/30"
        />
    );
};

const RowArrow: React.FC<{ dimmed?: boolean }> = ({ dimmed = false }) => (
    <span
        aria-hidden="true"
        className={cn(
            'inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-secondary text-[#230f0f]',
            dimmed && 'opacity-40',
        )}
    >
        <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2.2} />
    </span>
);

const RowBody: React.FC<{
    done: boolean;
    title: string;
    subtitle: string;
    trailing?: React.ReactNode;
}> = ({ done, title, subtitle, trailing }) => (
    <>
        <Marker done={done} />
        <span className="min-w-0 flex-1 leading-tight">
            <span
                className={cn(
                    'block truncate text-[13px]',
                    done ? 'font-medium text-white/80' : 'font-semibold text-white',
                )}
            >
                {title}
            </span>
            <span className="mt-0.5 block truncate text-xs text-white/[0.68]">{subtitle}</span>
        </span>
        {trailing}
    </>
);

const RowDivider: React.FC = () => (
    <span aria-hidden="true" className="my-0.5 block h-px w-full bg-white/[0.09]" />
);

/**
 * The dashboard's notebook page: three independent actions (daily question,
 * study focus, next mock) a reviewee can take in any order. Completed rows
 * show a maroon/gold check; unfinished rows show an empty circle, never a dot
 * that would imply the plan has to be worked top to bottom.
 */
export const TodayPlan: React.FC<TodayPlanProps> = ({
    daily,
    studyTitle,
    studySubtitle,
    studyDone,
    examTitle,
    examSubtitle,
    examDone,
    doneCount,
    headline,
}) => {
    const subject = subjectOf(daily);
    const canOpenDaily = Boolean(daily.question) && !daily.loading;
    const dailyDone = Boolean(daily.result);

    const dailySubtitle = daily.loading
        ? 'Loading today’s question…'
        : daily.question
          ? subject ?? 'Today’s question'
          : 'Not available today';

    const rings = [0, 1, 2, 3];

    return (
        <section aria-label="Today’s plan" className="relative">
            {/* Discbound notebook page: semi-circle punch holes bite into the left edge. */}
            <div className="flow-hero relative overflow-hidden rounded-[24px] pb-1 pl-[30px] pr-3.5 pt-3 text-white">
                <div className="pointer-events-none absolute inset-y-0 left-0 w-[18px]">
                    {rings.map((ring) => (
                        <span
                            key={ring}
                            aria-hidden="true"
                            className="absolute left-[-10px] aspect-square w-[20px] -translate-y-1/2 rounded-full bg-[#F9F6F0] shadow-[inset_-1px_0_0_rgba(0,0,0,0.12)]"
                            style={{ top: `${(ring + 0.5) * (100 / rings.length)}%` }}
                        />
                    ))}
                </div>
                <div className="flex items-start justify-between gap-2">
                    <h2 className="mb-1 font-serif text-[18px] font-semibold leading-[1.1] text-white">
                        {headline}
                    </h2>
                    <span className="shrink-0 rounded-full bg-white/[0.13] px-2 py-[3px] text-xs leading-tight text-white/75">
                        {doneCount} of 3 done
                    </span>
                </div>

                <button
                    type="button"
                    disabled={!canOpenDaily}
                    onClick={() => {
                        if (!canOpenDaily) return;
                        daily.clearError();
                        daily.setSheetOpen(true);
                    }}
                    className={cn(rowClass, !canOpenDaily && 'cursor-default disabled:opacity-100')}
                >
                    <RowBody
                        done={dailyDone}
                        title="Daily question"
                        subtitle={dailySubtitle}
                        trailing={<RowArrow dimmed={!canOpenDaily} />}
                    />
                </button>

                <RowDivider />

                <Link to="/study" className={rowClass}>
                    <RowBody
                        done={studyDone}
                        title={studyTitle}
                        subtitle={studySubtitle}
                        trailing={<RowArrow />}
                    />
                </Link>

                <RowDivider />

                <Link to="/exams" className={rowClass}>
                    <RowBody
                        done={examDone}
                        title={examTitle}
                        subtitle={examSubtitle}
                        trailing={<RowArrow />}
                    />
                </Link>
            </div>
        </section>
    );
};

export default TodayPlan;



