import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Check,
    Clock3,
    Flame,
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { NO_SUFFIX_VALUE, SUFFIX_OPTIONS, YEAR_LEVEL_OPTIONS } from '@/lib/userOptions';
import {
    buildProfileDefaults,
    buildProfileSchema,
    PROFILE_FIELDS,
    type ProfileFormValues,
} from '@/lib/profileForm';
import { cn } from '@/lib/utils';
import { ProfilePhotoField } from './ProfilePhotoField';

type Option = { id: string; name: string; code?: string | null };

const INTRO_SCREENS = [
    {
        id: 'study',
        title: 'Everything you need to review',
        body: 'Study decks and flashcards for your program track, all in one place.',
    },
    {
        id: 'exam',
        title: "Practice like it's exam day",
        body: 'Timed mock exams with scores and rationalizations after you submit.',
    },
    {
        id: 'daily',
        title: 'One small step every day',
        body: 'A daily question, your streak, and a calendar of what is coming up.',
    },
] as const;

const PROFILE_STEPS = [
    {
        title: 'Is this you?',
        subtitle: 'Check your name and add a photo if you want.',
    },
    {
        title: 'Where do you study?',
        subtitle: 'Tell us your campus, program track, year level, and section.',
    },
    {
        title: 'Your student details',
        subtitle: 'Add your student ID and contact number to finish.',
    },
] as const;

const PROFILE_STEP_FIELDS: Array<Array<keyof ProfileFormValues>> = [
    ['firstName', 'lastName', 'middleInitial', 'suffix'],
    ['campusId', 'trackId', 'yearLevel', 'section'],
    ['studentId', 'contactNumber'],
];

const introSkipKey = (email: string) => `reviewee-intro-skipped:${email.trim().toLowerCase()}`;

const readIntroSkipped = (email: string): boolean => {
    try {
        return localStorage.getItem(introSkipKey(email)) === '1';
    } catch {
        return false;
    }
};

const ErrorNotice: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
        <span>{children}</span>
    </div>
);

/* ─── Intro previews (mini versions of the real app surfaces) ─────────── */

const StudyPreview: React.FC = () => (
    <div className="relative mx-auto w-full max-w-[300px] pb-5">
        <div className="rounded-[22px] border border-flow-border bg-white p-3 shadow-[0_18px_34px_-24px_rgba(35,15,15,0.4)]">
            <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-flow-ink">Study decks</span>
                <span className="rounded-full bg-flow-gold-soft px-2 py-0.5 text-[10px] font-semibold text-[#5A3D00]">
                    General Education
                </span>
            </div>
            <div className="mt-2.5 space-y-2">
                <div className="rounded-[15px] bg-[#FBF6F0] p-2.5">
                    <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-semibold text-flow-ink">
                                Foundations of Education
                            </p>
                            <p className="text-[10px] text-flow-muted">24 cards · Flashcards</p>
                        </div>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-[#EFE2D8]">
                        <div className="h-full w-2/3 rounded-full bg-primary" />
                    </div>
                </div>
                <div className="rounded-[15px] bg-[#FBF6F0] p-2.5">
                    <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F1E4DA] text-primary">
                            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-semibold text-flow-ink">
                                Assessment of Learning
                            </p>
                            <p className="text-[10px] text-flow-muted">18 cards · Quiz</p>
                        </div>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-[#EFE2D8]">
                        <div className="h-full w-1/3 rounded-full bg-[#F2B744]" />
                    </div>
                </div>
            </div>
        </div>
        <div className="absolute -bottom-0 right-0 w-[156px] rounded-[16px] border border-flow-border bg-white p-2.5 shadow-[0_12px_24px_-16px_rgba(35,15,15,0.45)]">
            <p className="text-[10px] font-semibold text-primary">Flashcard 8 of 24</p>
            <p className="mt-1 text-[11px] font-medium leading-snug text-flow-ink">
                Which body regulates teacher licensure?
            </p>
        </div>
    </div>
);

const ExamPreview: React.FC = () => (
    <div className="relative mx-auto w-full max-w-[300px] pb-5">
        <div className="rounded-[22px] border border-flow-border bg-white p-3 shadow-[0_18px_34px_-24px_rgba(35,15,15,0.4)]">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <p className="text-[13px] font-semibold text-flow-ink">Mock exam</p>
                    <p className="text-[10px] text-flow-muted">Question 12 of 50</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-flow-gold-soft px-2 py-1 text-[10px] font-semibold text-[#5A3D00]">
                    <Clock3 className="h-3 w-3" aria-hidden="true" />
                    42:18
                </span>
            </div>
            <p className="mt-2.5 text-[11px] font-medium leading-snug text-flow-ink">
                Which assessment measures a student against a fixed standard?
            </p>
            <div className="mt-2 space-y-1.5">
                <div className="flex items-center gap-1.5 rounded-lg border border-flow-border px-2 py-1.5 text-[10px] text-flow-muted">
                    <span className="font-semibold">A</span> Norm-referenced test
                </div>
                <div className="flex items-center gap-1.5 rounded-lg border border-primary bg-primary/5 px-2 py-1.5 text-[10px] font-semibold text-primary">
                    <span>B</span> Criterion-referenced test
                </div>
            </div>
        </div>
        <div className="absolute -bottom-0 right-0 w-[168px] rounded-[16px] border border-flow-border bg-white p-2.5 shadow-[0_12px_24px_-16px_rgba(35,15,15,0.45)]">
            <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-flow-ink">Score 78%</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#3E4A2A]">
                    <Check className="h-3 w-3 text-primary" aria-hidden="true" /> Reviewed
                </span>
            </div>
            <p className="mt-1 text-[10px] leading-snug text-flow-muted">
                Criterion-referenced tests compare performance to a set standard.
            </p>
        </div>
    </div>
);

const DailyPreview: React.FC = () => (
    <div className="mx-auto w-full max-w-[300px] space-y-2.5">
        <div className="rounded-[22px] bg-primary p-3 text-white shadow-[0_18px_34px_-24px_rgba(90,16,16,0.65)]">
            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-white/80">Daily question</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-flow-gold-soft px-2 py-0.5 text-[10px] font-semibold text-[#5A3D00]">
                    <Flame className="h-3 w-3 text-primary" aria-hidden="true" />
                    3-day streak
                </span>
            </div>
            <p className="mt-2 text-[12px] font-medium leading-snug">
                Which domain covers learner motivation and classroom management?
            </p>
            <div className="mt-2.5 space-y-1.5">
                <div className="rounded-lg bg-white/12 px-2 py-1.5 text-[10px] text-white/85">
                    A. General Education
                </div>
                <div className="rounded-lg bg-white px-2 py-1.5 text-[10px] font-semibold text-primary">
                    B. Professional Education
                </div>
            </div>
        </div>
        <div className="flex items-center justify-between rounded-[18px] border border-flow-border bg-white px-3 py-2.5">
            <div>
                <p className="text-[11px] font-semibold text-flow-ink">This week</p>
                <p className="text-[10px] text-flow-muted">3 active days</p>
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
                    <span
                        key={`${day}-${index}`}
                        className={cn(
                            'flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-semibold',
                            index < 3
                                ? 'bg-primary text-secondary'
                                : 'bg-[#F6EEE6] text-[#B7A79E]',
                        )}
                    >
                        {day}
                    </span>
                ))}
            </div>
        </div>
    </div>
);

/* ─── Main flow ──────────────────────────────────────────────────────── */

interface RevieweeProfileSetupProps {
    email: string;
    suggestedFirstName: string | null;
    suggestedLastName: string | null;
    suggestedPicture: string | null;
}

export const RevieweeProfileSetup: React.FC<RevieweeProfileSetupProps> = ({
    email,
    suggestedFirstName,
    suggestedLastName,
    suggestedPicture,
}) => {
    const navigate = useNavigate();
    const { refreshProfile, logout } = useAuth();
    const fields = PROFILE_FIELDS.REVIEWEE;

    const [stage, setStage] = useState<'intro' | 'profile'>(() =>
        readIntroSkipped(email) ? 'profile' : 'intro',
    );
    const [introIndex, setIntroIndex] = useState(0);
    const [profileStep, setProfileStep] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [uploadedPicture, setUploadedPicture] = useState('');

    const tracksQuery = useQuery({
        queryKey: ['tracks'],
        enabled: stage === 'profile' && profileStep === 1,
        staleTime: 10 * 60_000,
        queryFn: async () => {
            const res = await api.get('/tracks');
            return (res.data?.data || []) as Option[];
        },
    });
    const campusesQuery = useQuery({
        queryKey: ['campuses'],
        enabled: stage === 'profile' && profileStep === 1,
        staleTime: 10 * 60_000,
        queryFn: async () => {
            const res = await api.get('/campuses');
            return (res.data?.data || []) as Option[];
        },
    });
    const tracks = tracksQuery.data ?? [];
    const campuses = campusesQuery.data ?? [];

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        trigger,
        formState: { errors },
    } = useForm<ProfileFormValues>({
        resolver: zodResolver(buildProfileSchema('REVIEWEE')),
        defaultValues: buildProfileDefaults('REVIEWEE'),
    });

    useEffect(() => {
        if (suggestedFirstName) setValue('firstName', suggestedFirstName);
        if (suggestedLastName) setValue('lastName', suggestedLastName);
    }, [suggestedFirstName, suggestedLastName, setValue]);

    const skipIntro = () => {
        try {
            // shortcut: browser storage can be cleared, so skip resets on a new device/browser; upgrade to a server flag if cross-device skip matters.
            localStorage.setItem(introSkipKey(email), '1');
        } catch {
            // Storage disabled — skip still applies for this visit.
        }
        setStage('profile');
    };

    const handleIntroNext = () => {
        if (introIndex < INTRO_SCREENS.length - 1) {
            setIntroIndex((index) => index + 1);
        } else {
            setStage('profile');
        }
    };

    const goNext = async () => {
        setError(null);
        const stepIsValid = await trigger(PROFILE_STEP_FIELDS[profileStep]);
        if (!stepIsValid) return;
        setProfileStep((step) => Math.min(step + 1, PROFILE_STEPS.length - 1));
    };

    const onSubmit = async (data: ProfileFormValues) => {
        setSubmitting(true);
        setError(null);

        try {
            await api.post('/auth/complete-profile', {
                firstName: data.firstName.trim(),
                lastName: data.lastName.trim(),
                middleInitial: data.middleInitial?.trim() || undefined,
                suffix: data.suffix?.trim() || undefined,
                picture: uploadedPicture || undefined,
                track_id: data.trackId || undefined,
                campus_id: data.campusId || undefined,
                yearLevel: data.yearLevel?.trim() || undefined,
                section: data.section?.trim() || undefined,
                studentId: data.studentId?.trim() || undefined,
                contactNumber: data.contactNumber?.trim() || undefined,
            });

            await refreshProfile();
            navigate('/dashboard', { replace: true });
        } catch (err) {
            if (isAxiosError<{ message?: string }>(err)) {
                setError(err.response?.data?.message ?? err.message);
            } else {
                setError('Could not finish setting up your account. Please try again.');
            }
            setSubmitting(false);
        }
    };

    const onInvalid = () => {
        setError('Please check the highlighted fields and try again.');
    };

    const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (profileStep < PROFILE_STEPS.length - 1) {
            void goNext();
            return;
        }
        void handleSubmit(onSubmit, onInvalid)();
    };

    const profileScreen = PROFILE_STEPS[profileStep];
    // react-hooks/incompatible-library: RHF's `watch()` cannot be memoized
    // safely; React Compiler will simply skip memoizing this component.
    // eslint-disable-next-line react-hooks/incompatible-library
    const suffixValue = watch('suffix');

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#F7F4EE] font-lexend leading-[1.6] text-[#1A0E0E] antialiased">
            <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />
            <div className="relative flex min-h-screen items-start justify-center sm:items-center sm:p-6">
                <main className="flex min-h-screen w-full max-w-[460px] flex-col overflow-y-auto bg-[#FFFDF9] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 sm:h-[min(780px,calc(100vh-3rem))] sm:min-h-0 sm:rounded-[28px] sm:border sm:border-[#EADFD3] sm:shadow-[0_36px_80px_-48px_rgba(58,39,39,0.45),0_10px_28px_-22px_rgba(58,39,39,0.28)]">
                    <header className="flex shrink-0 items-center justify-between gap-3">
                        <Link
                            to="/"
                            aria-label="Normalite EDGE home"
                            className="mkt-focus inline-flex items-center gap-2 rounded-md"
                        >
                            <img
                                src="/NormaliteEdgeLogo.svg"
                                alt=""
                                width={30}
                                height={30}
                                className="size-[30px]"
                            />
                            <span className="font-serif text-[16px] font-semibold tracking-[-0.015em] text-[#1a0e0e]">
                                Normalite EDGE
                            </span>
                        </Link>
                        {stage === 'intro' ? (
                            <button
                                type="button"
                                onClick={skipIntro}
                                className="mkt-focus rounded-full px-3 py-1.5 text-sm font-semibold text-[#6B5750] hover:text-primary"
                            >
                                Skip
                            </button>
                        ) : (
                            <span className="text-xs font-medium text-flow-muted">
                                Step {profileStep + 1} of {PROFILE_STEPS.length}
                            </span>
                        )}
                    </header>

                    {stage === 'intro' ? (
                        <div className="flex flex-1 flex-col">
                            <div className="flex flex-1 flex-col justify-center gap-5 py-5">
                                <div className="flex min-h-[260px] items-center justify-center">
                                    {introIndex === 0 && <StudyPreview />}
                                    {introIndex === 1 && <ExamPreview />}
                                    {introIndex === 2 && <DailyPreview />}
                                </div>
                                <div className="text-center">
                                    <h1 className="text-balance font-serif text-[clamp(1.75rem,5vw,2rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#230f0f]">
                                        {INTRO_SCREENS[introIndex].title}
                                    </h1>
                                    <p className="mx-auto mt-2.5 max-w-[330px] text-sm leading-relaxed text-[#6B5750]">
                                        {INTRO_SCREENS[introIndex].body}
                                    </p>
                                </div>
                            </div>

                            <div className="shrink-0 space-y-4">
                                <div
                                    className="flex items-center justify-center gap-1.5"
                                    aria-hidden="true"
                                >
                                    {INTRO_SCREENS.map((screen, index) => (
                                        <span
                                            key={screen.id}
                                            className={cn(
                                                'h-1.5 rounded-full transition-all duration-200',
                                                index === introIndex
                                                    ? 'w-5 bg-primary'
                                                    : 'w-1.5 bg-[#E3D5C9]',
                                            )}
                                        />
                                    ))}
                                </div>
                                <Button
                                    type="button"
                                    onClick={handleIntroNext}
                                    className="h-12 w-full rounded-full bg-primary text-base font-semibold text-white shadow-sm transition-all hover:bg-[#5a1010] active:scale-[0.99]"
                                >
                                    {introIndex === INTRO_SCREENS.length - 1
                                        ? 'Set up my profile'
                                        : 'Continue'}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <form
                            noValidate
                            onSubmit={handleFormSubmit}
                            className="flex flex-1 flex-col"
                        >
                            <div className="flex-1 py-4">
                                <h1 className="font-serif text-[clamp(1.65rem,4.6vw,1.9rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#230f0f]">
                                    {profileScreen.title}
                                </h1>
                                <p className="mt-1.5 text-sm leading-relaxed text-[#6B5750]">
                                    {profileScreen.subtitle}
                                </p>

                                {error && (
                                    <div className="mt-4">
                                        <ErrorNotice>{error}</ErrorNotice>
                                    </div>
                                )}

                                {profileStep === 0 && (
                                    <div className="mt-5 space-y-5">
                                        <ProfilePhotoField
                                            suggestedPicture={suggestedPicture}
                                            uploadedPicture={uploadedPicture}
                                            onUploadedPictureChange={setUploadedPicture}
                                            onError={setError}
                                        />

                                        <div className="grid gap-3.5 sm:grid-cols-2">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="firstName">First name</Label>
                                                <Input
                                                    id="firstName"
                                                    className="h-12 bg-white"
                                                    {...register('firstName')}
                                                />
                                                {errors.firstName && (
                                                    <p className="text-xs text-red-500">
                                                        {errors.firstName.message}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label htmlFor="lastName">Last name</Label>
                                                <Input
                                                    id="lastName"
                                                    className="h-12 bg-white"
                                                    {...register('lastName')}
                                                />
                                                {errors.lastName && (
                                                    <p className="text-xs text-red-500">
                                                        {errors.lastName.message}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label htmlFor="middleInitial">
                                                    Middle initial{' '}
                                                    <span className="font-normal normal-case text-gray-400">
                                                        (optional)
                                                    </span>
                                                </Label>
                                                <Input
                                                    id="middleInitial"
                                                    maxLength={1}
                                                    className="h-12 bg-white"
                                                    {...register('middleInitial')}
                                                />
                                                {errors.middleInitial && (
                                                    <p className="text-xs text-red-500">
                                                        {errors.middleInitial.message}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label htmlFor="suffix">Suffix</Label>
                                                <Select
                                                    value={suffixValue || NO_SUFFIX_VALUE}
                                                    onValueChange={(value) =>
                                                        setValue(
                                                            'suffix',
                                                            value === NO_SUFFIX_VALUE ? '' : value,
                                                            { shouldValidate: true },
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger id="suffix" className="h-12 bg-white">
                                                        <SelectValue placeholder="None" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value={NO_SUFFIX_VALUE}>
                                                            None
                                                        </SelectItem>
                                                        {SUFFIX_OPTIONS.map((option) => (
                                                            <SelectItem key={option} value={option}>
                                                                {option}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {profileStep === 1 && (
                                    <div className="mt-5 space-y-4">
                                        {(tracksQuery.isError || campusesQuery.isError) && (
                                            <ErrorNotice>
                                                Unable to load your school options. Please refresh and
                                                try again.
                                            </ErrorNotice>
                                        )}

                                        {fields.campus && (
                                            <div className="space-y-1.5">
                                                <Label>Campus</Label>
                                                <Select
                                                    value={watch('campusId') || ''}
                                                    onValueChange={(value) =>
                                                        setValue('campusId', value, {
                                                            shouldValidate: true,
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="h-12 bg-white">
                                                        <SelectValue placeholder="Select your campus" />
                                                    </SelectTrigger>
                                                    <SelectContent sideOffset={5}>
                                                        {campuses.map((campus) => (
                                                            <SelectItem
                                                                key={campus.id}
                                                                value={campus.id}
                                                            >
                                                                {campus.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {errors.campusId && (
                                                    <p className="text-xs text-red-500">
                                                        {errors.campusId.message}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {fields.track && (
                                            <div className="space-y-1.5">
                                                <Label>Program track</Label>
                                                <Select
                                                    value={watch('trackId') || ''}
                                                    onValueChange={(value) =>
                                                        setValue('trackId', value, {
                                                            shouldValidate: true,
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="h-12 bg-white">
                                                        <SelectValue placeholder="Select your program track" />
                                                    </SelectTrigger>
                                                    <SelectContent sideOffset={5}>
                                                        {tracks.map((track) => (
                                                            <SelectItem key={track.id} value={track.id}>
                                                                {track.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {errors.trackId && (
                                                    <p className="text-xs text-red-500">
                                                        {errors.trackId.message}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        <div className="grid gap-3.5 sm:grid-cols-2">
                                            {fields.yearLevel && (
                                                <div className="space-y-1.5">
                                                    <Label>Year level</Label>
                                                    <Select
                                                        value={watch('yearLevel') || ''}
                                                        onValueChange={(value) =>
                                                            setValue('yearLevel', value, {
                                                                shouldValidate: true,
                                                            })
                                                        }
                                                    >
                                                        <SelectTrigger className="h-12 bg-white">
                                                            <SelectValue placeholder="Select year" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {YEAR_LEVEL_OPTIONS.map((option) => (
                                                                <SelectItem
                                                                    key={option}
                                                                    value={option}
                                                                >
                                                                    {option}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    {errors.yearLevel && (
                                                        <p className="text-xs text-red-500">
                                                            {errors.yearLevel.message}
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            {fields.section && (
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="section">Section</Label>
                                                    <Input
                                                        id="section"
                                                        className="h-12 bg-white"
                                                        placeholder="e.g. A"
                                                        {...register('section')}
                                                    />
                                                    {errors.section && (
                                                        <p className="text-xs text-red-500">
                                                            {errors.section.message}
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {profileStep === 2 && (
                                    <div className="mt-5 space-y-4">
                                        {fields.studentId && (
                                            <div className="space-y-1.5">
                                                <Label htmlFor="studentId">Student ID</Label>
                                                <Input
                                                    id="studentId"
                                                    className="h-12 bg-white"
                                                    placeholder="e.g. 2025-12345"
                                                    {...register('studentId')}
                                                />
                                                {errors.studentId && (
                                                    <p className="text-xs text-red-500">
                                                        {errors.studentId.message}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {fields.contactNumber && (
                                            <div className="space-y-1.5">
                                                <Label htmlFor="contactNumber">Contact number</Label>
                                                <Input
                                                    id="contactNumber"
                                                    className="h-12 bg-white"
                                                    placeholder="09XXXXXXXXX"
                                                    inputMode="numeric"
                                                    {...register('contactNumber')}
                                                />
                                                {errors.contactNumber && (
                                                    <p className="text-xs text-red-500">
                                                        {errors.contactNumber.message}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="shrink-0 space-y-3">
                                <div className="flex gap-2.5">
                                    {profileStep > 0 && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                setError(null);
                                                setProfileStep((step) => step - 1);
                                            }}
                                            className="h-12 rounded-full border-flow-border bg-white px-4 text-sm font-semibold text-flow-ink"
                                        >
                                            <ArrowLeft size={17} aria-hidden="true" />
                                            Back
                                        </Button>
                                    )}
                                    {profileStep < PROFILE_STEPS.length - 1 ? (
                                        <Button
                                            type="button"
                                            onClick={() => void goNext()}
                                            className="h-12 flex-1 items-center gap-2 rounded-full bg-primary text-base font-semibold text-white shadow-sm transition-all hover:bg-[#5a1010] active:scale-[0.99]"
                                        >
                                            Continue
                                            <ArrowRight size={18} aria-hidden="true" />
                                        </Button>
                                    ) : (
                                        <Button
                                            type="submit"
                                            disabled={submitting}
                                            className="h-12 flex-1 items-center gap-2 rounded-full bg-primary text-base font-semibold text-white shadow-sm transition-all hover:bg-[#5a1010] active:scale-[0.99]"
                                        >
                                            {submitting ? 'Setting up…' : 'Start reviewing'}
                                            {!submitting && (
                                                <ArrowRight size={18} aria-hidden="true" />
                                            )}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </form>
                    )}

                    <button
                        type="button"
                        onClick={() => void logout()}
                        className="mkt-focus mt-4 shrink-0 self-center rounded-sm text-xs font-semibold text-primary hover:underline"
                    >
                        Use a different account
                    </button>
                </main>
            </div>
        </div>
    );
};

export default RevieweeProfileSetup;
