import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MarketingLayout from '@/components/marketing/MarketingLayout';
import FadeIn from '@/components/marketing/FadeIn';
import { useMotionPreference } from '@/contexts/MotionContext';
import { cn } from '@/lib/utils';

const WRAP = 'mx-auto w-full max-w-[1228px] px-[18px] min-[560px]:px-6';
const ACTIONS = 'flex flex-wrap justify-start gap-3 min-[560px]:justify-center';
const CTA_BTN = 'mkt-btn min-h-[52px] flex-auto px-7 text-[15.5px] min-[560px]:flex-none';

const EDGE = [
    { word: 'Everyday', line: 'Sessions short enough for a class break.' },
    { word: 'Digital', line: 'Every review tool in one place.' },
    { word: 'Guide', line: 'Your track sets what comes next.' },
    { word: 'Excellence', line: 'Every attempt scored and explained.' },
];

const PROOF = [
    'Your data stays with the university',
    'Campuses and programs match CNU',
    'No third-party LMS in the middle',
];

type BentoIcon = 'shield' | 'decks' | 'results' | 'calendar' | 'conference' | 'bell';

const BENTO_ICONS: Record<BentoIcon, React.ReactNode> = {
    shield: (
        <>
            <path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6l-7-3Z" />
            <path d="m9 12 2 2 4-4" />
        </>
    ),
    decks: (
        <>
            <rect x="3" y="7" width="13" height="14" rx="2" />
            <path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
        </>
    ),
    results: (
        <>
            <path d="M3 20h18" />
            <path d="M6 20v-6" />
            <path d="M12 20V6" />
            <path d="M18 20v-9" />
        </>
    ),
    calendar: (
        <>
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M8 3v4M16 3v4M3 11h18" />
        </>
    ),
    conference: (
        <>
            <rect x="3" y="6" width="12" height="12" rx="2" />
            <path d="m15 11 6-3.5v9L15 13" />
        </>
    ),
    bell: (
        <>
            <path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7" />
            <path d="M10.5 21a2 2 0 0 0 3 0" />
        </>
    ),
};

const BENTO_CARDS: { title: string; line: string; icon: BentoIcon }[] = [
    { title: 'Study decks', line: 'Gen Ed, Prof Ed, and majorship in three modes.', icon: 'decks' },
    { title: 'Results', line: 'Scores broken down by subject area.', icon: 'results' },
    { title: 'Calendar', line: 'Exam windows and study milestones.', icon: 'calendar' },
    { title: 'Conferences', line: 'Live review sessions on Zoom.', icon: 'conference' },
    { title: 'Notifications', line: 'Exam, session, and result alerts.', icon: 'bell' },
];

const Icon: React.FC<{ children: React.ReactNode; className?: string; strokeWidth?: number }> = ({
    children,
    className,
    strokeWidth = 1.8,
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        {children}
    </svg>
);

const CHECK_MARK = (
    <span
        className="grid size-6 shrink-0 place-items-center rounded-full bg-[rgba(242,183,68,0.22)]"
        aria-hidden="true"
    >
        <Icon className="size-[13px] text-secondary" strokeWidth={3.6}>
            <path d="M20 6 9 17l-5-5" />
        </Icon>
    </span>
);

const CALENDAR_CELLS: Array<'gold' | 'on' | undefined> = [
    undefined, undefined, 'gold', undefined, undefined, undefined, undefined,
    undefined, undefined, undefined, 'on', undefined, undefined, undefined,
    undefined, 'gold', undefined, undefined, undefined, 'on', undefined,
    undefined, undefined, undefined, undefined, 'gold', undefined, undefined,
    undefined, undefined, 'on', undefined, undefined, undefined, undefined,
];

const SLine: React.FC<{ className?: string }> = ({ className }) => (
    <span className={cn('block h-3 rounded-full bg-[#dcc8b0]', className)} />
);

const SSmall: React.FC<{ className?: string }> = ({ className }) => (
    <span className={cn('block h-[9px] rounded-full bg-[#e6d7c2]', className)} />
);

const SDot: React.FC<{ className?: string }> = ({ className }) => (
    <span className={cn('block size-[9px] shrink-0 rounded-full bg-[#ddcdbb]', className)} />
);

const SCard: React.FC<{ className?: string; children?: React.ReactNode }> = ({ className, children }) => (
    <div className={cn('rounded-[14px] border border-[#e9ded0] bg-white p-3', className)}>{children}</div>
);

const PhoneHead: React.FC = () => (
    <div className="absolute inset-x-0 top-0 flex h-[46px] items-center gap-[7px] bg-primary px-[18px]">
        <span className="block h-[7px] w-[34px] rounded-full bg-[rgba(253,245,238,0.55)]" />
        <span className="block h-[7px] w-[18px] rounded-full bg-[rgba(253,245,238,0.55)]" />
        <span className="ml-auto block h-[7px] w-[22px] rounded-full bg-[rgba(242,183,68,0.95)]" />
    </div>
);

const PhoneFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="relative aspect-[390/700] w-[min(390px,78vw)] rounded-[50px] bg-[linear-gradient(160deg,#33201f,#120909)] p-2.5 shadow-[0_46px_80px_-34px_rgba(0,0,0,0.85),inset_0_0_0_1px_rgba(255,255,255,0.09)]">
        <span className="absolute left-1/2 top-4 z-[3] h-[21px] w-[92px] -translate-x-1/2 rounded-full bg-[#0d0606]" />
        <div className="relative flex h-full flex-col gap-3 overflow-hidden rounded-[41px] bg-[#fbf7f1] px-4 pb-4 pt-[52px]">
            {children}
        </div>
    </div>
);

const MockScreen: React.FC = () => (
    <>
        <PhoneHead />
        <div className="flex items-center gap-2">
            <span className="block h-[26px] w-[62px] rounded-full bg-[rgba(122,30,30,0.16)]" />
            <span className="ml-auto block h-[26px] w-9 rounded-full bg-secondary" />
        </div>
        <SSmall className="w-[96%]" />
        <SCard className="grid gap-2.5 p-[15px]">
            <SLine className="w-[94%]" />
            <SLine className="w-[82%]" />
            <SLine className="w-[48%]" />
        </SCard>
        <span className="block h-[52px] rounded-[12px] border border-[rgba(122,30,30,0.45)] bg-[rgba(122,30,30,0.07)]" />
        <span className="block h-[52px] rounded-[12px] border border-[#e9ded0] bg-white" />
        <span className="block h-[52px] rounded-[12px] border border-[#e9ded0] bg-white" />
        <span className="block h-[52px] rounded-[12px] border border-[#e9ded0] bg-white" />
        <div className="mt-auto flex items-center gap-2">
            <span className="block h-10 flex-1 rounded-full border border-[#e9ded0] bg-white" />
            <span className="block h-10 flex-1 rounded-full bg-primary" />
        </div>
    </>
);

const DecksScreen: React.FC = () => (
    <>
        <PhoneHead />
        <div className="flex items-center gap-2">
            <SDot />
            <SSmall className="w-[44%]" />
            <span className="ml-auto block h-[18px] w-7 rounded-full bg-secondary" />
        </div>
        <SCard className="grid gap-2.5 p-4">
            <span className="block h-[17px] w-16 rounded-full bg-[rgba(122,30,30,0.14)]" />
            <SLine className="w-[86%]" />
            <SLine className="w-[64%]" />
            <SSmall className="w-[42%]" />
        </SCard>
        {['w-[70%]', 'w-[58%]', 'w-[64%]'].map((width) => (
            <SCard key={width} className="flex items-center gap-[9px] p-3">
                <SDot />
                <SSmall className={width} />
            </SCard>
        ))}
        <div className="mt-auto flex items-center gap-1.5">
            <SDot />
            <SDot />
            <SDot className="bg-primary" />
            <SDot />
            <SDot />
        </div>
        <span className="mt-auto block h-[46px] rounded-[12px] bg-primary" />
    </>
);

const CalendarScreen: React.FC = () => (
    <>
        <PhoneHead />
        <div className="flex items-center gap-2">
            <SSmall className="w-[38%]" />
            <span className="ml-auto block h-5 w-[34px] rounded-full bg-secondary" />
        </div>
        <div className="grid grid-cols-7 gap-1.5">
            {CALENDAR_CELLS.map((tone, i) => (
                <span
                    key={i}
                    className={cn(
                        'aspect-square rounded-[5px] bg-[#efe4d6]',
                        tone === 'on' && 'bg-primary opacity-85',
                        tone === 'gold' && 'bg-secondary',
                    )}
                />
            ))}
        </div>
        <div className="flex items-center gap-2">
            <span className="block h-[26px] w-1 rounded-full bg-primary" />
            <SSmall className="w-[66%]" />
        </div>
        <div className="flex items-center gap-2">
            <span className="block h-[26px] w-1 rounded-full bg-secondary" />
            <SSmall className="w-[48%]" />
        </div>
        <div className="flex items-center gap-2">
            <span className="block h-[26px] w-1 rounded-full bg-primary" />
            <SSmall className="w-[58%]" />
        </div>
        <span className="mt-auto block h-[46px] rounded-[12px] bg-primary" />
    </>
);

const ResultsScreen: React.FC = () => (
    <>
        <PhoneHead />
        <div className="flex items-center gap-2">
            <SSmall className="w-[40%]" />
            <span className="ml-auto block h-[18px] w-[30px] rounded-full bg-[rgba(122,30,30,0.16)]" />
        </div>
        <div className="relative mx-auto mb-0.5 mt-1 size-24 rounded-full bg-[conic-gradient(#7a1e1e_0_62%,#ecdfd0_62%_100%)] after:absolute after:inset-3.5 after:rounded-full after:bg-[#fbf7f1] after:content-['']" />
        <SSmall className="mx-auto mt-2 w-[52%]" />
        <div className="mt-1 flex h-[84px] items-end gap-[9px]">
            <span className="h-[46%] flex-1 rounded-t-[6px] rounded-b-[3px] bg-[#e5d8c8]" />
            <span className="h-[78%] flex-1 rounded-t-[6px] rounded-b-[3px] bg-[rgba(122,30,30,0.8)]" />
            <span className="h-[62%] flex-1 rounded-t-[6px] rounded-b-[3px] bg-[#e5d8c8]" />
            <span className="h-[34%] flex-1 rounded-t-[6px] rounded-b-[3px] bg-[#e5d8c8]" />
            <span className="h-[56%] flex-1 rounded-t-[6px] rounded-b-[3px] bg-secondary" />
        </div>
        <SCard className="grid gap-2 p-3">
            <SSmall className="w-[74%]" />
            <SSmall className="w-[52%]" />
        </SCard>
        <SCard className="grid gap-2 p-3">
            <SSmall className="w-[62%]" />
            <SSmall className="w-[40%]" />
        </SCard>
        <span className="mt-auto block h-[46px] rounded-[12px] bg-primary" />
    </>
);

const FEATURES: { heading: string; checks: string[]; visual: React.FC }[] = [
    {
        heading: 'Timed mocks that feel like exam day',
        checks: [
            'Full-length papers with section timers',
            'A written rationale after every item',
            'Autosave every 15 seconds',
        ],
        visual: MockScreen,
    },
    {
        heading: 'Study decks matched to your track',
        checks: [
            'Gen Ed, Prof Ed, and majorship decks',
            'Flashcard, view, and quiz modes',
            'Sessions pick up where you stopped',
        ],
        visual: DecksScreen,
    },
    {
        heading: 'Every deadline on one calendar',
        checks: [
            'Mock exam windows on one calendar',
            'Zoom conferences for live review',
            'Study milestones in the same view',
        ],
        visual: CalendarScreen,
    },
    {
        heading: 'Know which subject needs you',
        checks: [
            'Score breakdowns by subject area',
            'Every attempt kept in your history',
            'Missed items, with their rationales',
        ],
        visual: ResultsScreen,
    },
];

const HERO_WORDS = ['Excellence,', 'one', 'review', 'day', 'at', 'a', 'time.'] as const;

/**
 * The hero headline is written in word by word while a pen traces the line,
 * then the gold highlighter sweep lands on "Excellence". Word widths decide
 * each stroke's duration so the pen matches the reveal; reduced-motion users
 * get the finished headline immediately.
 */
const HeroTitle: React.FC = () => {
    const { reducedMotion } = useMotionPreference();
    const titleRef = useRef<HTMLHeadingElement>(null);
    const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const penRef = useRef<HTMLSpanElement>(null);
    const stripRef = useRef<HTMLSpanElement>(null);
    const [failed, setFailed] = useState(false);
    const armed = !reducedMotion && !failed;

    useEffect(() => {
        if (reducedMotion) return;
        const title = titleRef.current;
        const pen = penRef.current;
        const strip = stripRef.current;
        const words = wordRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
        if (!title || !pen || !strip || words.length !== HERO_WORDS.length) return;

        let cancelled = false;
        const animations: Animation[] = [];

        const run = async () => {
            try {
                // Never hold the headline hostage to a stuck font promise.
                await Promise.race([
                    document.fonts.ready,
                    new Promise<void>((resolve) => window.setTimeout(resolve, 250)),
                ]);
                if (cancelled) return;
                await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
                if (cancelled) return;

                const titleRect = title.getBoundingClientRect();
                const rects = words.map((word) => word.getBoundingClientRect());
                const LEAD = 140;
                const timings: { start: number; end: number; x0: number; x1: number; y: number }[] =
                    [];
                let cursor = LEAD;

                rects.forEach((rect, index) => {
                    const duration = Math.round(
                        Math.max(170, Math.min(430, 130 + rect.width * 0.5)),
                    );
                    timings.push({
                        start: cursor,
                        end: cursor + duration,
                        x0: rect.left - titleRect.left - 4,
                        x1: rect.right - titleRect.left + 2,
                        y: rect.top - titleRect.top + rect.height * 0.74,
                    });
                    if (index < rects.length - 1) {
                        const lineChanged = Math.abs(rects[index + 1].top - rect.top) > 4;
                        cursor += duration + (lineChanged ? 100 : 50);
                    } else {
                        cursor += duration;
                    }
                });

                const writeEnd = timings[timings.length - 1].end;
                const total = writeEnd + 320;

                timings.forEach((timing, index) => {
                    animations.push(
                        words[index].animate(
                            [
                                { clipPath: 'inset(-0.35em 100% -0.35em 0)' },
                                { clipPath: 'inset(-0.35em -0.2em -0.35em -0.2em)' },
                            ],
                            {
                                duration: timing.end - timing.start,
                                delay: timing.start,
                                easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
                                fill: 'both',
                            },
                        ),
                    );
                });

                const first = timings[0];
                const last = timings[timings.length - 1];
                const penFrames: Keyframe[] = [
                    {
                        offset: 0,
                        opacity: 0,
                        transform: `translate3d(${first.x0}px, ${first.y - 6}px, 0)`,
                    },
                    {
                        offset: 70 / total,
                        opacity: 1,
                        transform: `translate3d(${first.x0}px, ${first.y}px, 0)`,
                        easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
                    },
                ];

                timings.forEach((timing, index) => {
                    penFrames.push({
                        offset: timing.start / total,
                        opacity: 1,
                        transform: `translate3d(${timing.x0}px, ${timing.y}px, 0)`,
                        easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
                    });
                    penFrames.push({
                        offset: timing.end / total,
                        opacity: 1,
                        transform: `translate3d(${timing.x1}px, ${timing.y}px, 0)`,
                    });

                    const next = timings[index + 1];
                    if (next) {
                        const mid = (timing.end + next.start) / 2;
                        const sameLine = Math.abs(next.y - timing.y) < 4;
                        penFrames.push({
                            offset: mid / total,
                            opacity: 1,
                            transform: `translate3d(${(timing.x1 + next.x0) / 2}px, ${
                                (timing.y + next.y) / 2 - (sameLine ? 4 : 10)
                            }px, 0)`,
                        });
                    }
                });

                penFrames.push(
                    {
                        offset: (writeEnd + 80) / total,
                        opacity: 1,
                        transform: `translate3d(${last.x1 + 10}px, ${last.y - 8}px, 0)`,
                    },
                    {
                        offset: 1,
                        opacity: 0,
                        transform: `translate3d(${last.x1 + 34}px, ${last.y - 30}px, 0)`,
                    },
                );

                // The highlighter sweeps across once "Excellence" is written —
                // while the pen is still working through the rest of the line.
                const markDelay = timings[0].end + 60;

                animations.push(
                    pen.animate(penFrames, { duration: total, easing: 'linear', fill: 'both' }),
                    strip.animate(
                        [
                            { transform: 'rotate(-1.2deg) scaleX(0)' },
                            { transform: 'rotate(-1.2deg) scaleX(1)' },
                        ],
                        {
                            duration: 420,
                            delay: markDelay,
                            easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
                            fill: 'both',
                        },
                    ),
                );
            } catch {
                if (!cancelled) setFailed(true);
            }
        };

        void run();

        return () => {
            cancelled = true;
            animations.forEach((animation) => animation.cancel());
        };
    }, [reducedMotion]);

    return (
        <h1
            id="hero-title"
            ref={titleRef}
            className={cn(
                'relative max-w-[17ch] text-balance font-serif text-[clamp(2.6rem,6.1vw,4.9rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-[#1a0e0e] min-[560px]:mx-auto',
                armed && 'hero-title--armed',
            )}
        >
            {HERO_WORDS.map((word, index) => (
                <React.Fragment key={word}>
                    <span
                        ref={(el) => {
                            wordRefs.current[index] = el;
                        }}
                        className="hero-word"
                    >
                        {index === 0 ? (
                            <>
                                <span className="hero-mark">
                                    <span
                                        ref={stripRef}
                                        aria-hidden="true"
                                        className="hero-mark-strip"
                                    />
                                    Excellence
                                </span>
                                ,
                            </>
                        ) : (
                            word
                        )}
                    </span>
                    {index < HERO_WORDS.length - 1 && ' '}
                </React.Fragment>
            ))}
            <span ref={penRef} aria-hidden="true" className="hero-pen">
                <span className="hero-pen__body">
                    <svg viewBox="0 0 24 84" width="24" height="84" fill="none" aria-hidden="true">
                        <rect x="7" y="2" width="10" height="48" rx="5" fill="#7a1e1e" />
                        <rect x="9" y="5" width="2" height="32" rx="1" fill="#fff" opacity=".18" />
                        <rect x="7" y="44" width="10" height="7" fill="#f2b744" />
                        <path d="M7.5 51h9L14 68h-4L7.5 51Z" fill="#3a2727" />
                        <path d="M10 68h4l-2 15-2-15Z" fill="#1a0e0e" />
                        <path
                            d="M12 72v9"
                            stroke="#f2b744"
                            strokeWidth=".8"
                            strokeLinecap="round"
                            opacity=".8"
                        />
                    </svg>
                </span>
                <span className="hero-pen__ink" />
            </span>
        </h1>
    );
};
const LandingPage: React.FC = () => (
    <MarketingLayout>
        {/* Hero */}
        <section
            className="relative z-0 pb-[clamp(44px,5vw,72px)] pt-[clamp(48px,7vw,96px)] text-left min-[560px]:text-center"
            aria-labelledby="hero-title"
        >
            <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0 -z-10" />
            <div className={WRAP}>
                <HeroTitle />
                <p className="mt-[22px] max-w-[48ch] text-[clamp(1.02rem,1.35vw,1.18rem)] leading-[1.55] text-[#6b5750] min-[560px]:mx-auto">
                    Timed mock exams, track-matched study decks, and one calendar for every conference. Built
                    for CNU reviewees.
                </p>
                <div className={cn('mt-[30px]', ACTIONS)}>
                    <Link to="/register" className={CTA_BTN}>
                        Create account
                    </Link>
                    <Link to="/login" className={cn(CTA_BTN, 'mkt-btn--ghost')}>
                        Log in
                    </Link>
                </div>
                <div className="mt-[clamp(34px,4.5vw,56px)] overflow-hidden rounded-[14px] border border-[#e6ddd3] bg-white shadow-[0_60px_100px_-50px_rgba(58,39,39,0.5),0_12px_34px_-24px_rgba(58,39,39,0.3)]">
                    <img
                        src="https://res.cloudinary.com/dll6it35i/image/upload/v1773030327/Screenshot_2026-03-09_at_12-24-14_Normalite_EDGE_cgc5ry.png"
                        width={2265}
                        height={1344}
                        fetchPriority="high"
                        alt="A Normalite EDGE mock exam question with four answer choices and exam navigation controls."
                        className="aspect-[2265/1344] h-auto w-full object-cover object-left-top"
                    />
                </div>
            </div>
        </section>

        {/* Features */}
        <svg
            aria-hidden="true"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="block h-[clamp(46px,6.4vw,88px)] w-full"
        >
            <path
                fill="#1a0e0e"
                d="M0 60C120 100 240 100 360 60C480 20 600 20 720 60C840 100 960 100 1080 60C1200 20 1320 20 1440 60V120H0Z"
            />
        </svg>
        <section
            className="relative bg-[#1a0e0e] pt-[clamp(16px,2.6vw,36px)] text-[#f0e6dc]"
            aria-label="What is inside the review"
        >
            <div className={WRAP}>
                {FEATURES.map(({ heading, checks, visual: Visual }, i) => (
                    <FadeIn key={heading}>
                        <article className="grid grid-cols-1 items-center gap-[34px] py-[clamp(34px,6vw,48px)] min-[900px]:grid-cols-2 min-[900px]:gap-[clamp(30px,4.6vw,68px)] min-[900px]:py-[clamp(24px,3vw,40px)]">
                        <div>
                            <h2 className="max-w-[18ch] text-balance font-serif text-[clamp(1.85rem,3.2vw,2.95rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#fbf7f1] min-[900px]:max-w-[16ch]">
                                {heading}
                            </h2>
                            <ul className="mt-[clamp(22px,2.6vw,32px)] grid gap-3.5">
                                {checks.map((check) => (
                                    <li
                                        key={check}
                                        className="flex items-start gap-3 text-[15.5px] leading-[1.45] text-[#e8dcd2] min-[560px]:text-[16.5px]"
                                    >
                                        {CHECK_MARK}
                                        {check}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div
                            className={cn(
                                'flex justify-center',
                                i % 2 === 0 ? 'min-[900px]:order-[-1]' : 'min-[900px]:order-1',
                            )}
                            aria-hidden="true"
                        >
                            <PhoneFrame>
                                <Visual />
                            </PhoneFrame>
                        </div>
                    </article>
                    </FadeIn>
                ))}
            </div>
        </section>
        <svg
            aria-hidden="true"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="block h-[clamp(46px,6.4vw,88px)] w-full"
        >
            <path
                fill="#1a0e0e"
                d="M0 0H1440V60C1320 100 1200 100 1080 60C960 20 840 20 720 60C600 100 480 100 360 60C240 20 120 20 0 60Z"
            />
        </svg>

        {/* Bento */}
        <section
            className="pb-[clamp(44px,5vw,68px)] pt-[clamp(56px,7vw,100px)]"
            aria-labelledby="bento-title"
        >
            <div className={WRAP}>
                <FadeIn>
                    <h2
                        id="bento-title"
                        className="mx-auto max-w-[22ch] text-balance text-center font-serif text-[clamp(2rem,3.4vw,2.9rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#1a0e0e]"
                    >
                        Inside the review
                    </h2>
                </FadeIn>
                <div className="mt-[clamp(30px,4vw,46px)] grid grid-cols-1 gap-3 min-[560px]:grid-cols-2 min-[560px]:gap-4 min-[900px]:grid-cols-3">
                    <FadeIn className="col-span-1 flex min-[560px]:col-span-2 min-[900px]:row-span-2">
                    <article className="grid h-full w-full grid-cols-1 content-center items-start gap-[18px] rounded-[18px] border border-[#e6ddd3] bg-white p-6 min-[560px]:grid-cols-2 min-[560px]:gap-x-11 min-[560px]:gap-y-[26px] min-[560px]:p-[30px]">
                        <div>
                            <span
                                className="mb-3.5 grid size-11 shrink-0 place-items-center rounded-[13px] bg-[rgba(122,30,30,0.08)] text-primary"
                                aria-hidden="true"
                            >
                                <Icon className="size-[22px]">{BENTO_ICONS.shield}</Icon>
                            </span>
                            <h3 className="font-serif text-[clamp(1.7rem,2.4vw,2.2rem)] font-semibold tracking-[-0.02em] text-[#1a0e0e]">
                                Exam integrity
                            </h3>
                            <p className="max-w-[34ch] text-[16px] leading-[1.5] text-[#6b5750]">
                                Built to behave like the real sitting.
                            </p>
                        </div>
                        <ul className="mt-2 grid gap-[13px]">
                            {[
                                'Tab-switch detection',
                                'Auto-submit at the deadline',
                                'Per-question time tracking',
                            ].map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-[11px] text-[15.5px] leading-[1.4] text-[#3a2727]"
                                >
                                    <span
                                        className="grid size-[22px] shrink-0 place-items-center rounded-full bg-[rgba(122,30,30,0.1)]"
                                        aria-hidden="true"
                                    >
                                        <Icon className="size-3 text-primary" strokeWidth={3.6}>
                                            <path d="M20 6 9 17l-5-5" />
                                        </Icon>
                                    </span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </article>
                    </FadeIn>

                    {BENTO_CARDS.map(({ title, line, icon }, i) => (
                        <FadeIn key={title} delay={0.04 + i * 0.05} className="flex">
                            <article className="flex h-full w-full flex-col justify-center gap-3 rounded-[18px] border border-[#e6ddd3] bg-white p-6">
                                <span
                                    className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-[rgba(122,30,30,0.08)] text-primary"
                                    aria-hidden="true"
                                >
                                    <Icon className="size-[22px]">{BENTO_ICONS[icon]}</Icon>
                                </span>
                                <h3 className="text-[16.5px] font-semibold text-[#1a0e0e]">{title}</h3>
                                <p className="text-[14.5px] leading-[1.5] text-[#6b5750]">{line}</p>
                            </article>
                        </FadeIn>
                    ))}
                </div>
            </div>
        </section>

        {/* EDGE */}
        <section
            className="bg-[#f2ebe1] py-[clamp(56px,7vw,96px)] text-center"
            aria-labelledby="edge-title"
        >
            <div className={WRAP}>
                <FadeIn>
                    <h2
                        id="edge-title"
                        className="text-balance font-serif text-[clamp(1.55rem,2.3vw,2rem)] font-semibold tracking-[-0.02em] text-[#3a2727]"
                    >
                        What EDGE stands for
                    </h2>
                </FadeIn>
                <ul className="mx-auto mt-[clamp(26px,3.4vw,40px)] grid max-w-[460px] grid-cols-1 gap-[26px] min-[900px]:max-w-[820px] min-[900px]:grid-cols-2 min-[900px]:gap-x-10 min-[900px]:gap-y-[30px]">
                    {EDGE.map(({ word, line }, i) => (
                        <li key={word}>
                            <FadeIn delay={i * 0.07}>
                                <span className="block font-serif text-[clamp(2.2rem,4vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-primary">
                                    {word}
                                </span>
                                <p className="mt-2.5 text-[15.5px] leading-[1.5] text-[#3a2727]">{line}</p>
                            </FadeIn>
                        </li>
                    ))}
                </ul>
            </div>
        </section>

        {/* Ownership */}
        <section
            className="bg-primary py-[clamp(64px,8vw,108px)] text-center text-[#fdf5ee]"
            aria-labelledby="ownership-title"
        >
            <div className={WRAP}>
                <FadeIn>
                    <h2
                        id="ownership-title"
                        className="text-balance font-serif text-[clamp(2rem,3.6vw,3.1rem)] font-semibold tracking-[-0.02em] text-[#fdf5ee]"
                    >
                        Built by CNU, for CNU
                    </h2>
                </FadeIn>
                <ul className="mx-auto mt-[clamp(34px,4vw,46px)] grid max-w-[460px] grid-cols-1 gap-[18px] text-left min-[900px]:max-w-[1000px] min-[900px]:grid-cols-3 min-[900px]:gap-x-10 min-[900px]:gap-y-[26px]">
                    {PROOF.map((item, i) => (
                        <li
                            key={item}
                            className="border-t border-[rgba(253,245,238,0.3)] pt-[18px] text-[17px] leading-[1.45] text-[#f4e3d9]"
                        >
                            <FadeIn delay={i * 0.07} className="flex items-start gap-3">
                                {CHECK_MARK}
                                {item}
                            </FadeIn>
                        </li>
                    ))}
                </ul>
            </div>
        </section>

        {/* CTA */}
        <section
            className="bg-[#f2ebe1] py-[clamp(60px,7.5vw,100px)] text-center"
            aria-labelledby="cta-title"
        >
            <div className={WRAP}>
                <FadeIn>
                    <h2
                        id="cta-title"
                        className="text-balance font-serif text-[clamp(2.1rem,4vw,3.4rem)] font-semibold tracking-[-0.02em] text-[#1a0e0e]"
                    >
                        Ready when you are
                    </h2>
                </FadeIn>
                <FadeIn delay={0.07}>
                    <p className="mx-auto mt-[18px] max-w-[52ch] text-[17px] text-[#6b5750]">
                        Create your account with your @cnu.edu.ph Google account.
                    </p>
                </FadeIn>
                <FadeIn delay={0.14} className={cn('mt-7', ACTIONS)}>
                    <Link to="/register" className={CTA_BTN}>
                        Create account
                    </Link>
                    <Link to="/login" className={cn(CTA_BTN, 'mkt-btn--ghost')}>
                        Log in
                    </Link>
                </FadeIn>
            </div>
        </section>
    </MarketingLayout>
);

export default LandingPage;
