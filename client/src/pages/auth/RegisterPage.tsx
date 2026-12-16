import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import AuthLayout from '@/components/marketing/AuthLayout';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';

const STEPS = [
    'Sign in with your @cnu.edu.ph Google account',
    'Pick your program track, campus, year and section',
    'Start taking mock exams straight away',
];

const LINK_CLASS = 'mkt-focus rounded-sm font-semibold text-primary underline-offset-4 hover:underline';

/**
 * Sign-up entry point.
 *
 * `signInWithOAuth` creates the identity if it does not exist and signs in if
 * it does, so this fires exactly the same call as the login page — only the
 * framing differs. A returning user who lands here is simply signed in, which
 * is the correct outcome rather than an error.
 *
 * The route is kept because eight marketing CTAs link to /register.
 */
const RegisterPage: React.FC = () => {
    const { status } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (status === 'ready') navigate('/dashboard', { replace: true });
        if (status === 'needsProfile') navigate('/complete-profile', { replace: true });
    }, [status, navigate]);

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Your university Google account is all you need — no password to remember."
            footer={
                <>
                    Already have an account?{' '}
                    <Link to="/login" className={LINK_CLASS}>
                        Log in
                    </Link>
                </>
            }
        >
            <GoogleSignInButton label="Sign up with Google" />

            <p className="mt-3 text-center text-[13px] text-[#6b5750]">
                Only <strong className="font-semibold text-[#3a2727]">@cnu.edu.ph</strong> accounts
                can register.
            </p>

            <ol
                aria-label="Sign-up steps"
                className="mt-7 overflow-hidden rounded-[14px] border border-[#e6ddd3] bg-[#fbf8f4]"
            >
                {STEPS.map((step, index) => (
                    <li
                        key={step}
                        className="flex items-start gap-3.5 border-b border-[#e6ddd3] px-4 py-3.5 last:border-b-0"
                    >
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[rgba(122,30,30,0.08)] font-mono text-[11px] font-semibold text-primary">
                            {index + 1}
                        </span>
                        <span className="text-[14.5px] leading-[1.5] text-[#3a2727]">{step}</span>
                    </li>
                ))}
            </ol>

            <p className="mt-6 text-center text-[13px] leading-[1.6] text-[#6b5750]">
                Reviewers and partners from outside the university are added by an administrator.
            </p>
        </AuthLayout>
    );
};

export default RegisterPage;
