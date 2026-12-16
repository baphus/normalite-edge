import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';

const TRUST_POINTS = [
    'Sign in with your @cnu.edu.ph Google account',
    'Timed mock exams with a written rationale',
    'Study decks, results, and deadlines in one place',
];

const WRAP = 'mx-auto w-full max-w-[1228px] px-[18px] min-[560px]:px-6';

/**
 * Shared shell for the auth pages: a branded split card on a notebook dot
 * grid that carries the landing page's editorial field-guide language.
 */
const AuthLayout: React.FC<{
    title: string;
    subtitle: string;
    children: React.ReactNode;
    footer: React.ReactNode;
    wide?: boolean;
}> = ({ title, subtitle, children, footer, wide }) => (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F7F4EE] font-lexend leading-[1.6] text-[#1A0E0E] antialiased">
        <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />

        <header
            className={`relative z-10 ${WRAP} flex min-h-16 items-center justify-between gap-4 py-4 min-[560px]:min-h-[84px] min-[560px]:py-5`}
        >
            <Link
                to="/"
                aria-label="Normalite EDGE home"
                className="mkt-focus inline-flex items-center gap-2.5"
            >
                <img
                    src="/NormaliteEdgeLogo.svg"
                    alt=""
                    width={38}
                    height={38}
                    className="size-[32px] min-[560px]:size-[38px]"
                />
                <span className="whitespace-nowrap font-serif text-[16px] font-semibold tracking-[-0.015em] text-[#1a0e0e] min-[560px]:text-[20px]">
                    Normalite EDGE
                </span>
            </Link>
            <Link
                to="/"
                className="mkt-focus inline-flex items-center gap-1.5 rounded-md text-[14px] font-medium text-[#6b5750] underline-offset-4 transition-colors duration-150 hover:text-[#7a1e1e] hover:underline"
            >
                <ArrowLeft size={16} aria-hidden="true" />
                Back to home
            </Link>
        </header>

        <main className="relative z-10 flex flex-1 flex-col items-center px-[18px] pb-8 pt-2 min-[560px]:px-6 min-[560px]:pb-12 min-[560px]:pt-4">
            <div
                className={`mx-auto grid w-full overflow-hidden rounded-[22px] border border-[#e6ddd3] bg-white shadow-[0_36px_80px_-48px_rgba(58,39,39,0.45),0_10px_28px_-22px_rgba(58,39,39,0.28)] ${
                    wide
                        ? 'max-w-[1180px] lg:grid-cols-[minmax(0,1fr)_340px]'
                        : 'max-w-[1080px] lg:grid-cols-[minmax(0,1fr)_420px]'
                }`}
            >
                <div className="flex flex-col justify-center px-[22px] py-9 min-[560px]:px-10 min-[560px]:py-12 lg:px-[clamp(40px,5vw,64px)]">
                    <div className={`mx-auto w-full ${wide ? 'max-w-[560px]' : 'max-w-[420px]'}`}>
                        <h1 className="text-balance font-serif text-[clamp(2rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#1a0e0e]">
                            {title}
                        </h1>
                        <p className="mt-3 text-[15px] leading-[1.6] text-[#6b5750]">{subtitle}</p>

                        <div className="mt-7">{children}</div>

                        <div className="mt-8 border-t border-[#e6ddd3] pt-6 text-center text-sm text-[#6b5750]">
                            {footer}
                        </div>
                    </div>
                </div>

                <aside className="answer-grid-invert relative hidden flex-col justify-between overflow-hidden bg-[#5a1010] p-10 text-white lg:flex">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[#7a1e1e]"
                    />
                    <div className="relative">
                        <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-[#f2b744]" />
                        <h2 className="mt-6 text-balance font-serif text-[clamp(2rem,2.8vw,2.6rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#fdf5ee]">
                            Excellence, one review day at a time.
                        </h2>
                        <ul className="mt-8 grid gap-4">
                            {TRUST_POINTS.map((point) => (
                                <li
                                    key={point}
                                    className="flex items-start gap-3 text-[15px] leading-[1.5] text-[#f4e3d9]"
                                >
                                    <Check
                                        size={18}
                                        aria-hidden="true"
                                        className="mt-0.5 shrink-0 text-[#f2b744]"
                                    />
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="relative flex items-center gap-2.5">
                        <img
                            src="/NormaliteEdgeLogo.svg"
                            alt=""
                            width={32}
                            height={32}
                            className="size-8 rounded-full bg-[#f7f4ee] p-1"
                        />
                        <span className="font-serif text-[15px] font-semibold text-[#fbf7f1]">
                            Normalite EDGE
                        </span>
                    </div>
                </aside>
            </div>

            <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-[#6b5750]">
                © 2026 Cebu Normal University
            </p>
        </main>
    </div>
);

export default AuthLayout;
