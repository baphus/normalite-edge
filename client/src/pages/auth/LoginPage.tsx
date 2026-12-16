import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, Lock, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/components/marketing/AuthLayout';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';

const staffLoginSchema = z.object({
    email: z
        .string()
        .email('Invalid email address')
        .refine((email) => !email.toLowerCase().endsWith('@cnu.edu.ph'), {
            message: 'CNU accounts sign in with Google — use the button above.',
        }),
    password: z.string().min(1, 'Password is required'),
});

type StaffLoginValues = z.infer<typeof staffLoginSchema>;

const LINK_CLASS = 'mkt-focus rounded-sm font-semibold text-primary underline-offset-4 hover:underline';

/**
 * Google is the primary and only path for institutional accounts. The password
 * form below it exists solely for external staff — partner reviewers and the
 * break-glass administrator — who have no @cnu.edu.ph Workspace mailbox.
 */
const LoginPage: React.FC = () => {
    const { status, signInWithPassword } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [showStaffForm, setShowStaffForm] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(
        (location.state as { error?: string } | null)?.error ?? null
    );
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<StaffLoginValues>({ resolver: zodResolver(staffLoginSchema) });

    // Already signed in — send them where they belong instead of showing a
    // login form they cannot act on.
    useEffect(() => {
        if (status === 'ready') navigate('/dashboard', { replace: true });
        if (status === 'needsProfile') navigate('/complete-profile', { replace: true });
    }, [status, navigate]);

    const onSubmit = async (data: StaffLoginValues) => {
        setLoading(true);
        setError(null);

        try {
            await signInWithPassword(data.email.trim().toLowerCase(), data.password);
            // AuthContext picks up the new session and the effect above routes.
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to sign in. Please try again.');
            setLoading(false);
        }
    };

    const iconClass =
        'pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8b776e] transition-colors group-focus-within:text-primary';
    const inputClass =
        'h-12 rounded-[10px] border-[#d9cfc4] bg-[#fbf8f4] pl-11 pr-3 text-[15px] text-[#1a0e0e] shadow-none transition-colors placeholder:text-[#8b776e] focus-visible:border-primary focus-visible:ring-primary';
    const labelClass = 'text-[13px] font-medium text-[#3a2727]';

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in with your CNU Google account to continue your LEPT review."
            footer={
                <>
                    New here?{' '}
                    <Link to="/register" className={LINK_CLASS}>
                        Create your account
                    </Link>
                </>
            }
        >
            {error && (
                <div className="mb-6 flex items-start gap-2.5 rounded-[10px] border border-red-200 bg-red-50 p-3.5 text-[13.5px] leading-[1.5] text-red-800">
                    <AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                    {error}
                </div>
            )}

            <GoogleSignInButton label="Continue with Google" />

            <p className="mt-3 text-center text-[13px] text-[#6b5750]">
                Use your <strong className="font-semibold text-[#3a2727]">@cnu.edu.ph</strong> account.
            </p>

            <div className="my-7 flex items-center gap-3">
                <span aria-hidden="true" className="h-px flex-1 bg-[#e6ddd3]" />
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#6b5750]">
                    Staff and partners
                </span>
                <span aria-hidden="true" className="h-px flex-1 bg-[#e6ddd3]" />
            </div>

            {!showStaffForm ? (
                <button
                    type="button"
                    onClick={() => setShowStaffForm(true)}
                    className="mkt-btn mkt-btn--ghost h-12 w-full text-[15px]"
                >
                    Sign in with a password instead
                </button>
            ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div className="space-y-1.5">
                        <Label htmlFor="email" className={labelClass}>
                            Email
                        </Label>
                        <div className="group relative">
                            <div className={iconClass}>
                                <Mail size={18} aria-hidden="true" />
                            </div>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.org"
                                className={inputClass}
                                {...register('email')}
                            />
                        </div>
                        {errors.email && (
                            <p className="text-[13px] text-red-700">{errors.email.message}</p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password" className={labelClass}>
                                Password
                            </Label>
                            <Link
                                to="/forgot-password"
                                className="mkt-focus rounded-sm text-[13px] font-semibold text-primary underline-offset-4 transition-colors hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <div className="group relative">
                            <div className={iconClass}>
                                <Lock size={18} aria-hidden="true" />
                            </div>
                            <Input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                className={`${inputClass} pr-11`}
                                {...register('password')}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="mkt-focus absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#8b776e] transition-colors hover:text-[#1a0e0e]"
                            >
                                {showPassword ? (
                                    <EyeOff size={18} aria-hidden="true" />
                                ) : (
                                    <Eye size={18} aria-hidden="true" />
                                )}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="text-[13px] text-red-700">{errors.password.message}</p>
                        )}
                    </div>

                    <Button
                        type="submit"
                        disabled={loading}
                        className="mkt-btn h-12 w-full text-[15px] disabled:opacity-60"
                    >
                        {loading ? 'Signing in…' : 'Log in'}
                        {!loading && <LogIn size={18} aria-hidden="true" />}
                    </Button>
                </form>
            )}
        </AuthLayout>
    );
};

export default LoginPage;
