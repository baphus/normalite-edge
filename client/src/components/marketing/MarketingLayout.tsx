import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

const WRAP = 'mx-auto w-full max-w-[1228px] px-[18px] min-[560px]:px-6';

const FooterLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
    <Link
        to={to}
        className="mkt-focus-dark text-[14.5px] text-[#ded2c8] no-underline transition-colors duration-150 hover:text-white hover:underline hover:underline-offset-4"
    >
        {children}
    </Link>
);

const BrandLink: React.FC = () => (
    <Link
        to="/"
        aria-label="Normalite EDGE home"
        className="mkt-focus inline-flex items-center gap-2 min-[560px]:gap-[11px]"
    >
        <img
            src="/NormaliteEdgeLogo.svg"
            alt=""
            width={38}
            height={38}
            className="size-[30px] min-[560px]:size-[38px]"
        />
        <span className="whitespace-nowrap font-serif text-[15px] font-semibold tracking-[-0.015em] text-[#1a0e0e] min-[560px]:text-[20px]">
            Normalite EDGE
        </span>
    </Link>
);

const MarketingLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, status, logout } = useAuth();
    const [profileOpen, setProfileOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#F7F4EE] font-lexend leading-[1.6] text-[#1A0E0E] antialiased">
            <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
                <a
                    href="#main-content"
                    className="mkt-focus sr-only rounded-lg bg-[#1a0e0e] px-[18px] py-3 font-medium text-[#f7f4ee] focus:not-sr-only focus:fixed focus:left-4 focus:top-3.5 focus:z-[100]"
                >
                    Skip to content
                </a>

                {/* Header */}
                <header className="sticky top-0 z-50 border-b border-[#e6ddd3] bg-[#F7F4EE]">
                    <div
                        className={`${WRAP} flex min-h-16 items-center justify-between gap-2.5 min-[560px]:min-h-[76px] min-[560px]:gap-5`}
                    >
                        <BrandLink />
                        <div className="flex items-center gap-2.5 min-[560px]:gap-5">
                            {status === 'ready' && user ? (
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setProfileOpen((open) => !open)}
                                        className="mkt-focus flex items-center gap-2 rounded-full p-1 transition-transform duration-150 active:scale-95"
                                        aria-label="Open profile menu"
                                        aria-expanded={profileOpen}
                                    >
                                        {user.picture ? (
                                            <Avatar className="h-9 w-9">
                                                <AvatarImage
                                                    src={user.picture}
                                                    alt={user.name}
                                                    className="object-cover"
                                                />
                                                <AvatarFallback className="bg-primary text-xs text-white">
                                                    {user.firstName?.[0]}
                                                    {user.lastName?.[0]}
                                                </AvatarFallback>
                                            </Avatar>
                                        ) : (
                                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
                                                {user.firstName?.[0]}
                                                {user.lastName?.[0]}
                                            </div>
                                        )}
                                        <svg
                                            className={`h-4 w-4 text-[#6b5750] transition-transform duration-150 ${profileOpen ? 'rotate-180' : ''}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 9l-7 7-7-7"
                                            />
                                        </svg>
                                    </button>
                                    {profileOpen && (
                                        <>
                                            <div
                                                className="fixed inset-0 z-40"
                                                onClick={() => setProfileOpen(false)}
                                                aria-hidden="true"
                                            />
                                            <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-[#e6ddd3] bg-white shadow-lg">
                                                <div className="px-4 py-3">
                                                    <p className="truncate text-sm font-semibold text-[#1a0e0e]">
                                                        {user.name}
                                                    </p>
                                                    <p className="truncate text-xs text-[#6b5750]">
                                                        {user.email}
                                                    </p>
                                                </div>
                                                <hr className="border-[#e6ddd3]" />
                                                <Link
                                                    to="/dashboard"
                                                    onClick={() => setProfileOpen(false)}
                                                    className="mkt-focus flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#3a2727] transition-colors duration-150 hover:bg-[#f7f4ee]"
                                                >
                                                    <span
                                                        className="material-symbols-outlined text-[18px]"
                                                        aria-hidden="true"
                                                    >
                                                        dashboard
                                                    </span>
                                                    Dashboard
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setProfileOpen(false);
                                                        logout();
                                                    }}
                                                    className="mkt-focus flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 transition-colors duration-150 hover:bg-red-50"
                                                >
                                                    <span
                                                        className="material-symbols-outlined text-[18px]"
                                                        aria-hidden="true"
                                                    >
                                                        logout
                                                    </span>
                                                    Sign out
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        className="mkt-focus whitespace-nowrap text-[13px] font-medium text-primary transition-colors duration-150 hover:underline hover:underline-offset-4 min-[560px]:text-[15px]"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="mkt-btn min-h-10 px-3 text-[13px] min-[560px]:min-h-11 min-[560px]:px-5 min-[560px]:text-[14.5px]"
                                    >
                                        Create account
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main id="main-content" className="flex-1">
                    {children}
                </main>

                {/* Footer */}
                <footer className="bg-[#1A0E0E] pb-[26px] pt-[clamp(48px,6vw,72px)] text-[#ded2c8]">
                    <div className={WRAP}>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-9 min-[900px]:grid-cols-[1.6fr_1fr_1fr_1fr]">
                            <div className="col-span-2 min-[900px]:col-span-1">
                                <Link
                                    to="/"
                                    aria-label="Normalite EDGE home"
                                    className="mkt-focus-dark inline-flex items-center gap-2.5"
                                >
                                    <img
                                        src="/NormaliteEdgeLogo.svg"
                                        alt=""
                                        width={34}
                                        height={34}
                                        className="size-[34px] rounded-full bg-[#f7f4ee] p-1"
                                    />
                                    <span className="font-serif text-[19px] font-semibold text-[#fbf7f1]">
                                        Normalite EDGE
                                    </span>
                                </Link>
                                <p className="mt-3.5 max-w-[30ch] text-[14.5px] leading-[1.6] text-[#b7a79b]">
                                    The LEPT review platform of Cebu Normal University.
                                </p>
                            </div>

                            <nav aria-label="Platform">
                                <h3 className="mb-3.5 text-[13px] font-medium tracking-[0.02em] text-[#F2B744]">
                                    Platform
                                </h3>
                                <ul className="grid gap-[9px]">
                                    <li>
                                        <FooterLink to="/login">Log in</FooterLink>
                                    </li>
                                    <li>
                                        <FooterLink to="/register">Create account</FooterLink>
                                    </li>
                                    <li>
                                        <FooterLink to="/faq">FAQ</FooterLink>
                                    </li>
                                </ul>
                            </nav>

                            <nav aria-label="Company">
                                <h3 className="mb-3.5 text-[13px] font-medium tracking-[0.02em] text-[#F2B744]">
                                    Company
                                </h3>
                                <ul className="grid gap-[9px]">
                                    <li>
                                        <FooterLink to="/about">About</FooterLink>
                                    </li>
                                    <li>
                                        <FooterLink to="/contact">Contact</FooterLink>
                                    </li>
                                </ul>
                            </nav>

                            <nav aria-label="Legal">
                                <h3 className="mb-3.5 text-[13px] font-medium tracking-[0.02em] text-[#F2B744]">
                                    Legal
                                </h3>
                                <ul className="grid gap-[9px]">
                                    <li>
                                        <FooterLink to="/privacy">Privacy Policy</FooterLink>
                                    </li>
                                    <li>
                                        <FooterLink to="/terms">Terms &amp; Conditions</FooterLink>
                                    </li>
                                </ul>
                            </nav>
                        </div>

                        <div className="mt-[clamp(34px,4vw,48px)] flex flex-col gap-2 border-t border-[rgba(247,244,238,0.14)] pt-5 text-[12.5px] min-[560px]:flex-row min-[560px]:flex-wrap min-[560px]:justify-between min-[560px]:gap-x-6 min-[560px]:gap-y-2">
                            <p className="text-[#9c8c81]">© 2026 Cebu Normal University</p>
                            <p className="text-[#9c8c81]">Osmeña Blvd, Cebu City 6000</p>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default MarketingLayout;
