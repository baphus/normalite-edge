import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    AlertCircle,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Plus,
    Video,
    FileText,
    Flag,
    Clock,
    Users,
    CheckCircle2,
    ExternalLink,
    AlignLeft,
    Clock3,
    LinkIcon,
    ChevronDown,
    Loader2,
    Pencil,
    Trash2,
    Flame,
    Snowflake,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ExamScheduleDialog } from '@/components/calendar/ExamScheduleDialog';
import { PROGRAM_TRACKS } from '@/components/calendar/programTracks';
import { StartStreakModal } from '@/components/StartStreakModal';
import { StreakFlame } from '@/components/streak/StreakFlame';
import { StreakSheet } from '@/components/streak/StreakSheet';
import { StreakWeekStrip } from '@/components/streak/StreakWeekStrip';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import api from '@/lib/axios';
import { queryClient } from '@/lib/queryClient';
import { safeExternalUrl } from '@/lib/safeUrl';
import { useAuth } from '@/contexts/AuthContext';
import { useStreakContext } from '@/contexts/StreakContext';
import { toLocalDateKey, type StreakState } from '@/lib/streak';
import { cn } from '@/lib/utils';

/* ────────────────────────────────────────────────────────────────────────── */
/* Types                                                                       */
/* ────────────────────────────────────────────────────────────────────────── */

type EventType = 'exam_start' | 'exam_deadline' | 'conference';

interface CalendarEvent {
    id: string;
    type: EventType;
    title: string;
    date: string;      // YYYY-MM-DD
    time?: string;     // HH:mm
    color: 'blue' | 'red' | 'violet';
    meta?: Record<string, unknown>;
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Conference wizard types (mirrors VideoConferencePage)                       */
/* ────────────────────────────────────────────────────────────────────────── */

/* PROGRAM_TRACKS is imported from ExamScheduleDialog */

const WIZARD_STEPS = [
    { id: 1, label: 'Date', icon: CalendarDays },
    { id: 2, label: 'Time', icon: Clock3 },
    { id: 3, label: 'Details', icon: AlignLeft },
];

interface WizardState {
    date: Date | undefined;
    startTime: string;
    endTime: string;
    title: string;
    description: string;
    meetingLink: string;
    recordingLink: string;
    programTracks: string[];
    allPrograms: boolean;
}

const INITIAL_WIZARD: WizardState = {
    date: undefined,
    startTime: '',
    endTime: '',
    title: '',
    description: '',
    meetingLink: '',
    recordingLink: '',
    programTracks: [],
    allPrograms: true,
};

/* ────────────────────────────────────────────────────────────────────────── */
/* Helpers                                                                     */
/* ────────────────────────────────────────────────────────────────────────── */

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

const formatTime = (t: string) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 === 0 ? 12 : h % 12;
    return `${hour}:${m.toString().padStart(2, '0')} ${suffix}`;
};

const calcDuration = (start: string, end: string) => {
    if (!start || !end) return '';
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const total = (eh * 60 + em) - (sh * 60 + sm);
    if (total <= 0) return '';
    const h = Math.floor(total / 60);
    const mn = total % 60;
    if (h === 0) return `${mn}m`;
    if (mn === 0) return `${h}h`;
    return `${h}h ${mn}m`;
};

const normalizeMeetingLink = (v: string) => {
    const t = v.trim();
    if (!t) return '';
    return /^https?:\/\//i.test(t) ? t : `https://${t}`;
};

const normalizeOptionalLink = (v: string) => {
    const t = v.trim();
    if (!t) return undefined;
    return normalizeMeetingLink(t);
};

const toUtcIso = (date: Date) => {
    const y = date.getFullYear();
    const mo = date.getMonth();
    const d = date.getDate();
    return new Date(Date.UTC(y, mo, d, 0, 0, 0)).toISOString();
};

/** Full-width bar on the calendar grid */
const EVENT_BAR: Record<EventType, string> = {
    exam_start:    'bg-blue-500 text-white',
    exam_deadline: 'bg-rose-500 text-white',
    conference:    'bg-violet-500 text-white',
};

/** Left-border accent card in the detail panel */
const EVENT_ACCENT: Record<EventType, string> = {
    exam_start:    'border-l-blue-500 bg-blue-50/60',
    exam_deadline: 'border-l-rose-500 bg-rose-50/60',
    conference:    'border-l-violet-500 bg-violet-50/60',
};

const EVENT_ICON_COLOR: Record<EventType, string> = {
    exam_start:    'text-blue-500',
    exam_deadline: 'text-rose-500',
    conference:    'text-violet-500',
};

const EVENT_LABEL: Record<EventType, string> = {
    exam_start:    'Opens',
    exam_deadline: 'Closes',
    conference:    'Conference',
};

const EVENT_LEGEND: { type: EventType; label: string }[] = [
    { type: 'exam_start', label: 'Exam opens' },
    { type: 'exam_deadline', label: 'Exam closes' },
    { type: 'conference', label: 'Conference' },
];

const EventGlyph: React.FC<{ type: EventType; size?: number; className?: string }> = ({
    type,
    size = 13,
    className,
}) => {
    const Icon = type === 'conference' ? Video : type === 'exam_deadline' ? Flag : FileText;
    return <Icon size={size} className={className} aria-hidden="true" />;
};

const toDateKey = (date: Date) => toLocalDateKey(date);

const parseDateKey = (key: string) => {
    const [y, mo, d] = key.split('-').map(Number);
    return new Date(y, mo - 1, d);
};

const addDays = (date: Date, amount: number) => {
    const next = new Date(date);
    next.setDate(next.getDate() + amount);
    return next;
};

const streakVariantFor = (state: StreakState): 'ember' | 'snow' | 'cooling' | 'ended' => {
    if (state === 'FROZEN') return 'snow';
    if (state === 'COOLING') return 'cooling';
    if (state === 'ENDED') return 'ended';
    return 'ember';
};

const TIME_SLOTS: { value: string; label: string }[] = (() => {
    const slots = [];
    for (let h = 6; h <= 22; h++) {
        for (const m of [0, 30]) {
            if (h === 22 && m === 30) continue;
            const value = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
            slots.push({ value, label: formatTime(value) });
        }
    }
    return slots;
})();

/* ────────────────────────────────────────────────────────────────────────── */
/* TimeSelect                                                                  */
/* ────────────────────────────────────────────────────────────────────────── */

interface TimeSelectProps {
    value: string;
    onChange: (v: string) => void;
    label: string;
}

const TimeSelect: React.FC<TimeSelectProps> = ({ value, onChange, label }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const h = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', h);
        return () => document.removeEventListener('mousedown', h);
    }, []);

    useEffect(() => {
        if (open && value && listRef.current) {
            const el = listRef.current.querySelector(`[data-value="${value}"]`) as HTMLElement | null;
            el?.scrollIntoView({ block: 'nearest' });
        }
    }, [open, value]);

    return (
        <div className="relative" ref={ref}>
            <p className="text-xs font-medium text-slate-500 mb-1.5">{label}</p>
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                className={cn(
                    'h-9 w-full rounded-lg border flex items-center justify-between px-3 text-sm transition-all bg-white shadow-sm',
                    value ? 'text-slate-900' : 'text-slate-500',
                    open
                        ? 'border-primary ring-2 ring-primary/10'
                        : 'border-slate-200 hover:border-slate-300',
                )}
            >
                <span className="flex items-center gap-2">
                    <Clock3 size={13} className="text-slate-500 shrink-0" />
                    {value ? formatTime(value) : 'Select time'}
                </span>
                <ChevronDown size={13} className={cn('text-slate-500 transition-transform duration-150', open && 'rotate-180')} />
            </button>
            {open && (
                <div className="absolute z-40 top-full mt-1 left-0 right-0 rounded-xl border border-slate-150 bg-white shadow-xl overflow-hidden">
                    <div className="px-3 pt-3 pb-2 border-b border-slate-100 space-y-1.5">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Custom time</p>
                        <input
                            type="time"
                            defaultValue={value}
                            onChange={e => { if (e.target.value) { onChange(e.target.value); setOpen(false); } }}
                            className="h-8 w-full rounded-lg border border-slate-200 px-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                    </div>
                    <div className="max-h-44 overflow-y-auto py-1" ref={listRef}>
                        {TIME_SLOTS.map(slot => (
                            <button
                                key={slot.value}
                                data-value={slot.value}
                                type="button"
                                onClick={() => { onChange(slot.value); setOpen(false); }}
                                className={cn(
                                    'w-full px-3 py-1.5 text-left text-xs font-medium transition-colors',
                                    value === slot.value
                                        ? 'bg-primary/8 text-primary font-semibold'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                                )}
                            >
                                {slot.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

/* ────────────────────────────────────────────────────────────────────────── */
/* Wizard Step Indicator                                                       */
/* ────────────────────────────────────────────────────────────────────────── */

const StepIndicator: React.FC<{ current: number }> = ({ current }) => (
    <div className="flex items-center mb-5">
        {WIZARD_STEPS.map((step, idx) => {
            const done = step.id < current;
            const active = step.id === current;
            return (
                <React.Fragment key={step.id}>
                    <div className="flex flex-col items-center gap-1">
                        <div className={cn(
                            'h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-semibold transition-all',
                            done && 'bg-primary text-white',
                            active && 'bg-primary text-white ring-4 ring-primary/15',
                            !done && !active && 'bg-slate-100 text-slate-500',
                        )}>
                            {done ? <CheckCircle2 size={14} /> : step.id}
                        </div>
                        <span className={cn(
                            'text-[11px] font-semibold uppercase tracking-wider',
                            active ? 'text-primary' : done ? 'text-primary/50' : 'text-slate-500',
                        )}>
                            {step.label}
                        </span>
                    </div>
                    {idx < WIZARD_STEPS.length - 1 && (
                        <div className={cn('flex-1 h-px mx-2 -mt-3 transition-colors', done ? 'bg-primary/30' : 'bg-slate-200')} />
                    )}
                </React.Fragment>
            );
        })}
    </div>
);

/* ────────────────────────────────────────────────────────────────────────── */
/* CalendarPage                                                                */
/* ────────────────────────────────────────────────────────────────────────── */

const EMPTY_EVENTS: CalendarEvent[] = [];

type DayStatus = 'studied' | 'snow' | 'nothing' | 'today' | 'upcoming';

const DAY_STATUS_LABEL: Record<DayStatus, string> = {
    studied: 'Studied',
    snow: 'Snow Day',
    nothing: 'Nothing recorded',
    today: 'Today — not yet',
    upcoming: 'Upcoming',
};

const dayStatusFor = (
    dateKey: string,
    todayKey: string,
    activeDays: string[],
    snowDates: string[],
): DayStatus => {
    if (activeDays.includes(dateKey)) return 'studied';
    if (snowDates.includes(dateKey)) return 'snow';
    if (dateKey === todayKey) return 'today';
    if (dateKey > todayKey) return 'upcoming';
    return 'nothing';
};

const DayStatusBadge: React.FC<{ status: DayStatus }> = ({ status }) => {
    const tone =
        status === 'studied'
            ? 'bg-streak-ember-soft text-streak-ember-deep'
            : status === 'snow'
                ? 'bg-streak-frost-soft text-streak-frost-deep'
                : status === 'today'
                    ? 'bg-primary/10 text-primary'
                    : 'bg-slate-100 text-slate-600';

    return (
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', tone)}>
            {status === 'studied' && <CheckCircle2 size={13} aria-hidden="true" />}
            {status === 'snow' && <Snowflake size={13} aria-hidden="true" />}
            {status === 'today' && <Flame size={13} aria-hidden="true" />}
            {status === 'upcoming' && <CalendarDays size={13} aria-hidden="true" />}
            {status === 'nothing' && <Clock size={13} aria-hidden="true" />}
            {DAY_STATUS_LABEL[status]}
        </span>
    );
};

function streakSummaryCopy(
    state: StreakState,
    streakCount: number,
    longestStreak: number,
    endedStreak: number | null,
): { label: string; headline: string; body: string } {
    switch (state) {
        case 'ON_TRACK':
            return {
                label: 'On track',
                headline: `${streakCount}-day streak`,
                body: 'You showed up today. Keep going at your own pace.',
            };
        case 'COOLING':
            return {
                label: 'Cooling',
                headline: `${streakCount}-day streak`,
                body: 'Still alive — one small action today keeps it warm.',
            };
        case 'FROZEN':
            return {
                label: 'Snow Day',
                headline: `${streakCount}-day streak`,
                body: "A Snow Day covered yesterday. Today's action keeps it moving.",
            };
        case 'ENDED': {
            const ended = endedStreak ?? longestStreak;
            return {
                label: 'Streak ended',
                headline: `${ended}-day streak`,
                body: `Your best is still ${longestStreak} ${longestStreak === 1 ? 'day' : 'days'}. Start again whenever you're ready.`,
            };
        }
        default:
            return {
                label: 'No streak yet',
                headline: 'Day 1 starts with one action',
                body: 'Daily questions, study decks, and mock exams all count.',
            };
    }
}

interface StreakSummaryProps {
    streakCount: number;
    longestStreak: number;
    state: StreakState;
    endedStreak: number | null;
    activeDays: string[];
    snowDates: string[];
    snowDays: { allowance: number; remainingThisMonth: number };
    today: Date;
    onOpen: () => void;
}

const StreakSummaryCard: React.FC<StreakSummaryProps> = ({
    streakCount,
    longestStreak,
    state,
    endedStreak,
    activeDays,
    snowDates,
    snowDays,
    today,
    onOpen,
}) => {
    const copy = streakSummaryCopy(state, streakCount, longestStreak, endedStreak);

    return (
        <button
            type="button"
            onClick={onOpen}
            className="relative w-full rounded-xl border border-streak-ember/20 bg-gradient-to-br from-streak-ember-soft to-white p-4 text-left shadow-sm transition-colors hover:border-streak-ember/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:flex md:items-center md:gap-4 md:pr-10"
        >
                <div className="flex items-start gap-3 md:min-w-0 md:flex-1">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-streak-ember/15 bg-white">
                        <StreakFlame size={24} variant={streakVariantFor(state)} />
                    </span>
                    <div className="min-w-0 flex-1 pr-5 md:pr-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-streak-ember-deep">
                            {copy.label}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold leading-tight text-streak-ink">
                            {copy.headline}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{copy.body}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span className="whitespace-nowrap">
                                Best streak{' '}
                                <span className="font-semibold tabular-nums text-slate-800">{longestStreak}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                <Snowflake size={13} className="shrink-0 text-streak-frost-deep" aria-hidden="true" />
                                Snow Days{' '}
                                <span className="font-semibold tabular-nums text-streak-frost-deep">
                                    {snowDays.remainingThisMonth}/{snowDays.allowance} left
                                </span>
                            </span>
                        </div>
                    </div>
                </div>
                <div className="mt-3 border-t border-streak-ember/10 pt-3 md:mt-0 md:w-52 md:shrink-0 md:border-0 md:pt-0">
                    <StreakWeekStrip activeDays={activeDays} snowDates={snowDates} today={today} />
                </div>
            <ChevronRight
                size={16}
                className="absolute right-4 top-4 shrink-0 text-slate-400 md:top-1/2 md:-translate-y-1/2"
                aria-hidden="true"
            />
        </button>
    );
};

const StreakSummarySkeleton: React.FC = () => (
    <div
        aria-hidden="true"
        className="animate-pulse rounded-xl border border-streak-ember/20 bg-gradient-to-br from-streak-ember-soft to-white p-4 shadow-sm"
    >
        <div className="flex items-start gap-3 md:items-center">
            <span className="h-10 w-10 shrink-0 rounded-xl bg-white/80" />
            <div className="min-w-0 flex-1 space-y-2">
                <span className="block h-2.5 w-16 rounded-full bg-streak-ember/15" />
                <span className="block h-4 w-36 max-w-full rounded-full bg-streak-ember/15" />
                <span className="block h-3 w-full max-w-sm rounded-full bg-streak-ember/10" />
                <span className="block h-3 w-48 max-w-full rounded-full bg-streak-ember/10" />
            </div>
        </div>
    </div>
);

const EventRow: React.FC<{ event: CalendarEvent; onOpen: () => void }> = ({ event, onOpen }) => (
    <button
        type="button"
        onClick={onOpen}
        className="w-full rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 text-left transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
        <div className="flex items-start gap-2.5">
            <span className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-50', EVENT_ICON_COLOR[event.type])}>
                <EventGlyph type={event.type} size={14} />
            </span>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium leading-tight text-slate-900">{event.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    {event.time && (
                        <span className="inline-flex items-center gap-1">
                            <Clock size={12} aria-hidden="true" />
                            {formatTime(event.time)}
                        </span>
                    )}
                    <span className="font-medium text-slate-600">{EVENT_LABEL[event.type]}</span>
                </div>
            </div>
            <ChevronRight size={14} className="mt-1 shrink-0 text-slate-400" aria-hidden="true" />
        </div>
    </button>
);

const CalendarPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const canManage = user?.role === 'ADMIN' || user?.role === 'REVIEWER';
    const isReviewee = user?.role === 'REVIEWEE';

    const [today] = useState(() => new Date());
    const todayKey = toDateKey(today);
    const [viewYear, setViewYear] = useState(today.getFullYear());
    const [viewMonth, setViewMonth] = useState(today.getMonth() + 1); // 1-indexed

    // Inline selected day vs. the day detail sheet
    const [selectedDate, setSelectedDate] = useState<string | null>(todayKey);
    const [detailDate, setDetailDate] = useState<string | null>(null);
    const [mobileView, setMobileView] = useState<'month' | 'agenda'>('month');
    const [focusedDate, setFocusedDate] = useState<string | null>(todayKey);
    const [streakSheetOpen, setStreakSheetOpen] = useState(false);
    const [startStreakOpen, setStartStreakOpen] = useState(false);

    const gridRef = useRef<HTMLDivElement>(null);
    const pendingFocusRef = useRef<string | null>(null);
    const lastAutoSelectedMonthRef = useRef<string | null>(null);

    // Conference wizard
    const [wizardOpen, setWizardOpen] = useState(false);
    const [wizardStep, setWizardStep] = useState(1);
    const [wizard, setWizard] = useState<WizardState>(INITIAL_WIZARD);
    const [wizardErrors, setWizardErrors] = useState<Record<string, string>>({});
    const [wizardSaving, setWizardSaving] = useState(false);

    // Exam dialog
    const [examDialogDate, setExamDialogDate] = useState<Date | null>(null);

    const openNewExam = (date?: Date) => {
        setExamDialogDate(date ?? null);
    };

    // Edit/delete conference
    const [editingConferenceId, setEditingConferenceId] = useState<string | null>(null);
    const [deleteConferenceId, setDeleteConferenceId] = useState<string | null>(null);
    const [deleteConferenceTitle, setDeleteConferenceTitle] = useState('');
    const [deleting, setDeleting] = useState(false);

    // Streak data comes from the shared provider (same tz-aware fetch as the rest of the app).
    const {
        streakCount,
        longestStreak,
        activeDays,
        snowDays,
        state: streakState,
        endedStreak,
        loading: streakLoading,
    } = useStreakContext();
    const snowDates = snowDays?.protectedDates ?? [];

    /* ── Events ─────────────────────────────────────────────────────────── */
    const eventsQuery = useQuery({
        queryKey: ['calendar', viewYear, viewMonth],
        queryFn: async () => {
            const res = await api.get('/calendar', { params: { year: viewYear, month: viewMonth } });
            return (res.data?.data ?? []) as CalendarEvent[];
        },
    });
    const events: CalendarEvent[] = eventsQuery.isError ? EMPTY_EVENTS : (eventsQuery.data ?? EMPTY_EVENTS);
    const loading = eventsQuery.isLoading;
    const hasError = eventsQuery.isError;

    const monthPrefix = `${viewYear}-${String(viewMonth).padStart(2, '0')}-`;
    const monthKey = monthPrefix.slice(0, 7);

    const eventsByDate = useMemo(() => {
        const map = new Map<string, CalendarEvent[]>();
        const sorted = [...events].sort((a, b) => {
            const dc = a.date.localeCompare(b.date);
            if (dc !== 0) return dc;
            return (a.time ?? '').localeCompare(b.time ?? '');
        });
        for (const ev of sorted) {
            if (!ev.date.startsWith(monthPrefix)) continue;
            if (!map.has(ev.date)) map.set(ev.date, []);
            map.get(ev.date)!.push(ev);
        }
        return map;
    }, [events, monthPrefix]);

    const monthAgenda = useMemo(() => {
        const groups: { date: string; items: CalendarEvent[] }[] = [];
        for (const [date, items] of eventsByDate) {
            groups.push({ date, items });
        }
        groups.sort((a, b) => a.date.localeCompare(b.date));
        return groups;
    }, [eventsByDate]);

    /* ── Calendar grid ──────────────────────────────────────────────────── */
    const firstDay = new Date(viewYear, viewMonth - 1, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: (number | null)[] = [
        ...Array(firstDay).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
    while (cells.length % 7 !== 0) cells.push(null);

    const weeks: (number | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

    /* ── Month navigation ───────────────────────────────────────────────── */
    const changeMonth = (delta: number) => {
        const next = new Date(viewYear, viewMonth - 1 + delta, 1);
        setViewYear(next.getFullYear());
        setViewMonth(next.getMonth() + 1);
        setSelectedDate(null);
        setFocusedDate(null);
    };

    const prevMonth = () => changeMonth(-1);
    const nextMonth = () => changeMonth(1);

    const goToToday = () => {
        setViewYear(today.getFullYear());
        setViewMonth(today.getMonth() + 1);
        setSelectedDate(todayKey);
        setFocusedDate(todayKey);
        lastAutoSelectedMonthRef.current = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    };

    /* ── Default selection: today if in month, else first event, else the 1st ── */
    useEffect(() => {
        if (loading) return;
        if (lastAutoSelectedMonthRef.current === monthKey) return;
        lastAutoSelectedMonthRef.current = monthKey;
        const todayInMonth = todayKey.startsWith(monthPrefix) ? todayKey : null;
        const firstEventDate = events
            .filter((ev) => ev.date.startsWith(monthPrefix))
            .map((ev) => ev.date)
            .sort()[0] ?? null;
        const next = todayInMonth ?? firstEventDate ?? `${monthPrefix}01`;
        setSelectedDate(next);
        setFocusedDate(next);
    }, [loading, monthKey, monthPrefix, events, todayKey]);

    useEffect(() => {
        const key = pendingFocusRef.current;
        if (!key) return;
        const el = gridRef.current?.querySelector<HTMLElement>(`[data-date="${key}"]`);
        if (el) {
            el.focus();
            pendingFocusRef.current = null;
        }
    }, [viewYear, viewMonth, focusedDate, selectedDate]);

    const selectDay = (key: string) => {
        setSelectedDate(key);
        setFocusedDate(key);
    };

    const openDayDetail = (key: string) => {
        selectDay(key);
        setDetailDate(key);
    };

    const handleGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        const target = e.target as HTMLElement | null;
        const key = target?.closest<HTMLElement>('[data-date]')?.dataset.date;
        if (!key) return;

        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectDay(key);
            return;
        }

        let next: Date | null = null;
        if (e.key === 'ArrowLeft') next = addDays(parseDateKey(key), -1);
        else if (e.key === 'ArrowRight') next = addDays(parseDateKey(key), 1);
        else if (e.key === 'ArrowUp') next = addDays(parseDateKey(key), -7);
        else if (e.key === 'ArrowDown') next = addDays(parseDateKey(key), 7);
        else if (e.key === 'Home') next = addDays(parseDateKey(key), -parseDateKey(key).getDay());
        else if (e.key === 'End') next = addDays(parseDateKey(key), 6 - parseDateKey(key).getDay());
        if (!next) return;

        e.preventDefault();
        const nextKey = toDateKey(next);
        const nextMonthKey = nextKey.slice(0, 7);
        if (nextMonthKey !== monthKey) {
            lastAutoSelectedMonthRef.current = nextMonthKey;
            setViewYear(next.getFullYear());
            setViewMonth(next.getMonth() + 1);
            setSelectedDate(nextKey);
            setFocusedDate(nextKey);
            pendingFocusRef.current = nextKey;
            return;
        }
        setSelectedDate(nextKey);
        setFocusedDate(nextKey);
        gridRef.current?.querySelector<HTMLElement>(`[data-date="${nextKey}"]`)?.focus();
    };

    /* ── Selected day ───────────────────────────────────────────────────── */
    const selectedEvents = selectedDate ? (eventsByDate.get(selectedDate) ?? []) : [];
    const selectedDayStatus =
        selectedDate && isReviewee && !streakLoading
            ? dayStatusFor(selectedDate, todayKey, activeDays, snowDates)
            : null;
    const tabbableDate = focusedDate && focusedDate.startsWith(monthPrefix)
        ? focusedDate
        : selectedDate && selectedDate.startsWith(monthPrefix)
            ? selectedDate
            : todayKey.startsWith(monthPrefix)
                ? todayKey
                : `${monthPrefix}01`;

    const detailEvents = detailDate ? (eventsByDate.get(detailDate) ?? []) : [];

    /* ── Conference wizard helpers ──────────────────────────────────────── */
    const openNewConference = (prefillDate?: Date) => {
        setEditingConferenceId(null);
        setWizard({ ...INITIAL_WIZARD, date: prefillDate ?? undefined });
        setWizardErrors({});
        setWizardStep(1);
        setWizardOpen(true);
    };

    const openEditConference = async (conferenceId: string) => {
        try {
            const res = await api.get(`/sessions/${conferenceId}`);
            const s = res.data?.data;
            if (!s) return;
            const startAt = s.startAt ? new Date(s.startAt) : undefined;
            const endAt = s.endAt ? new Date(s.endAt) : undefined;
            const mkTime = (d?: Date) => d
                ? `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
                : '';
            const rawDate = s.scheduledDate ?? s.startAt;
            const parsedUtc = rawDate ? new Date(rawDate) : undefined;
            // Conference times are stored as UTC wall-clock values; convert the
            // UTC calendar date back into a local date for the wizard picker.
            const parsedDate = parsedUtc && !Number.isNaN(parsedUtc.getTime())
                ? new Date(parsedUtc.getUTCFullYear(), parsedUtc.getUTCMonth(), parsedUtc.getUTCDate())
                : undefined;
            setWizard({
                date: parsedDate,
                startTime: mkTime(startAt),
                endTime: mkTime(endAt),
                title: s.title ?? '',
                description: s.description ?? '',
                meetingLink: s.meetingLink ?? '',
                recordingLink: s.recordingLink ?? '',
                programTracks: s.programTrack ? [s.programTrack] : [],
                allPrograms: !s.programTrack,
            });
            setEditingConferenceId(conferenceId);
            setWizardErrors({});
            setWizardStep(1);
            setWizardOpen(true);
        } catch { /* ignore */ }
    };

    const validateWizardStep = (): boolean => {
        const errs: Record<string, string> = {};
        if (wizardStep === 1 && !wizard.date) errs.date = 'Please select a date.';
        if (wizardStep === 2) {
            if (!wizard.startTime) errs.startTime = 'Start time is required.';
            if (!wizard.endTime) errs.endTime = 'End time is required.';
            if (wizard.startTime && wizard.endTime && wizard.endTime <= wizard.startTime)
                errs.endTime = 'End time must be after start time.';
        }
        if (wizardStep === 3) {
            if (!wizard.title.trim()) errs.title = 'Title is required.';
            if (!wizard.meetingLink.trim()) errs.meetingLink = 'Meeting link is required.';
            if (wizard.recordingLink.trim()) {
                try {
                    new URL(normalizeMeetingLink(wizard.recordingLink));
                } catch {
                    errs.recordingLink = 'Recording link must be a valid URL.';
                }
            }
            if (!wizard.allPrograms && wizard.programTracks.length === 0)
                errs.programTracks = 'Select at least one program or choose All Programs.';
        }
        setWizardErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleWizardNext = () => {
        if (!validateWizardStep()) return;
        if (wizardStep < 3) setWizardStep(s => s + 1);
        else void handleWizardSubmit();
    };

    const handleWizardSubmit = async () => {
        if (!validateWizardStep()) return;
        setWizardSaving(true);
        try {
            const payload = {
                title: wizard.title.trim(),
                description: wizard.description.trim() || undefined,
                scheduledDate: toUtcIso(wizard.date!),
                startTime: wizard.startTime,
                endTime: wizard.endTime,
                platform: 'custom',
                meetingLink: normalizeMeetingLink(wizard.meetingLink),
                recordingLink: normalizeOptionalLink(wizard.recordingLink),
                programTrack: wizard.allPrograms ? undefined : wizard.programTracks[0] ?? undefined,
                programTracks: wizard.allPrograms ? undefined : wizard.programTracks,
                allPrograms: wizard.allPrograms,
            };
            if (editingConferenceId) {
                await api.put(`/sessions/${editingConferenceId}`, payload);
            } else {
                await api.post('/sessions', payload);
            }
            void queryClient.invalidateQueries({ queryKey: ['calendar'] });
            void queryClient.invalidateQueries({ queryKey: ['sessions'] });
            setWizardOpen(false);
        } catch { /* ignore */ }
        finally { setWizardSaving(false); }
    };

    const handleDeleteConference = async () => {
        if (!deleteConferenceId) return;
        setDeleting(true);
        try {
            await api.delete(`/sessions/${deleteConferenceId}`);
            void queryClient.invalidateQueries({ queryKey: ['calendar'] });
            void queryClient.invalidateQueries({ queryKey: ['sessions'] });
            setDeleteConferenceId(null);
        } catch { /* ignore */ }
        finally { setDeleting(false); }
    };

    const handleStreakChoice = (choice: 'daily-question' | 'study-deck' | 'take-exam') => {
        setStartStreakOpen(false);
        if (choice === 'daily-question') navigate('/dashboard');
        else if (choice === 'study-deck') navigate('/study');
        else navigate('/exams');
    };

    /* ── Render ─────────────────────────────────────────────────────────── */
    return (
        <div className="flex h-full flex-col overflow-hidden bg-slate-50/60">
            {/* ── Toolbar ───────────────────────────────────────────────── */}
            <div className="shrink-0 border-b border-slate-200/80 bg-white">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-4 lg:px-6">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={goToToday}
                            className="h-9 rounded-lg px-2.5 text-xs font-medium md:h-8"
                        >
                            Today
                        </Button>
                        <div className="flex items-center">
                            <button
                                type="button"
                                onClick={prevMonth}
                                aria-label="Previous month"
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:h-8 md:w-8"
                            >
                                <ChevronLeft size={16} aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                onClick={nextMonth}
                                aria-label="Next month"
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:h-8 md:w-8"
                            >
                                <ChevronRight size={16} aria-hidden="true" />
                            </button>
                        </div>
                        <h1 className="truncate text-[18px] font-semibold tracking-tight text-slate-900">
                            {MONTH_NAMES[viewMonth - 1]}{' '}
                            <span className="font-normal text-slate-500">{viewYear}</span>
                        </h1>
                        {loading && (
                            <span role="status" className="ml-1 inline-flex items-center text-slate-500">
                                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                                <span className="sr-only">Loading events</span>
                            </span>
                        )}
                    </div>
                    {canManage && (
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <Button
                                type="button"
                                size="sm"
                                className="h-9 gap-1.5 rounded-lg px-2.5 text-xs font-medium md:h-8"
                                onClick={() => openNewExam(selectedDate ? parseDateKey(selectedDate) : undefined)}
                            >
                                <Plus size={13} aria-hidden="true" /> Add exam
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                className="h-9 gap-1.5 rounded-lg px-2.5 text-xs font-medium md:h-8"
                                onClick={() => openNewConference(selectedDate ? parseDateKey(selectedDate) : undefined)}
                            >
                                <Plus size={13} aria-hidden="true" /> Add conference
                            </Button>
                        </div>
                    )}
                </div>
                <ul
                    aria-label="Calendar legend"
                    className="mx-auto grid max-w-7xl list-none grid-cols-3 gap-x-2 gap-y-1.5 px-3 pb-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-x-4 sm:px-4 lg:px-6"
                >
                    {EVENT_LEGEND.map(({ type, label }) => (
                        <li key={type} className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-600">
                            <EventGlyph type={type} size={14} className={cn('shrink-0', EVENT_ICON_COLOR[type])} />
                            <span className="truncate">{label}</span>
                        </li>
                    ))}
                    {isReviewee && (
                        <>
                            <li className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-600">
                                <Flame size={14} className="shrink-0 text-streak-ember-deep" aria-hidden="true" />
                                <span className="truncate">Studied</span>
                            </li>
                            <li className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-600">
                                <Snowflake size={14} className="shrink-0 text-streak-frost-deep" aria-hidden="true" />
                                <span className="truncate">Snow Day</span>
                            </li>
                        </>
                    )}
                </ul>
            </div>

            {/* ── Content ───────────────────────────────────────────────── */}
            <div className="flex-1 overflow-y-auto">
                <div className="mx-auto max-w-7xl space-y-3 p-3 sm:p-4 lg:p-6">
                    {isReviewee && (
                        <section aria-label="Streak summary" aria-busy={streakLoading || undefined}>
                            {streakLoading ? (
                                <StreakSummarySkeleton />
                            ) : (
                                <StreakSummaryCard
                                    streakCount={streakCount}
                                    longestStreak={longestStreak}
                                    state={streakState}
                                    endedStreak={endedStreak}
                                    activeDays={activeDays}
                                    snowDates={snowDates}
                                    snowDays={snowDays}
                                    today={today}
                                    onOpen={() => setStreakSheetOpen(true)}
                                />
                            )}
                        </section>
                    )}

                    {hasError && (
                        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5">
                            <AlertCircle size={16} className="shrink-0 text-rose-600" aria-hidden="true" />
                            <p className="min-w-0 flex-1 text-xs font-medium text-rose-800">
                                Couldn't load events for this month.{isReviewee ? ' Your streak and progress are still here.' : ''}
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 rounded-lg text-xs"
                                onClick={() => void eventsQuery.refetch()}
                            >
                                Retry
                            </Button>
                        </div>
                    )}

                    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-6">
                        <div className="min-w-0 space-y-3">
                            {/* Mobile Month | Agenda toggle */}
                            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 md:hidden" role="group" aria-label="Calendar view">
                                <button
                                    type="button"
                                    aria-pressed={mobileView === 'month'}
                                    onClick={() => setMobileView('month')}
                                    className={cn(
                                        'h-9 rounded-md px-3 text-xs font-medium transition-colors',
                                        mobileView === 'month' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-50',
                                    )}
                                >
                                    Month
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={mobileView === 'agenda'}
                                    onClick={() => setMobileView('agenda')}
                                    className={cn(
                                        'h-9 rounded-md px-3 text-xs font-medium transition-colors',
                                        mobileView === 'agenda' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-50',
                                    )}
                                >
                                    Agenda
                                </button>
                            </div>

                            {/* Month grid */}
                            <section
                                aria-label="Month grid"
                                className={cn(
                                    'overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm',
                                    mobileView === 'agenda' && 'hidden md:block',
                                )}
                            >
                                <div
                                    role="grid"
                                    aria-label={`${MONTH_NAMES[viewMonth - 1]} ${viewYear} calendar`}
                                    aria-busy={loading}
                                    ref={gridRef}
                                    onKeyDown={handleGridKeyDown}
                                >
                                    <div role="row" className="grid grid-cols-7 border-b border-slate-200/80 bg-white">
                                        {DAYS_OF_WEEK.map((d) => (
                                            <div
                                                key={d}
                                                role="columnheader"
                                                className="py-2 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500"
                                            >
                                                {d.slice(0, 3)}
                                            </div>
                                        ))}
                                    </div>
                                    {weeks.map((week, wi) => (
                                        <div key={wi} role="row" className="grid grid-cols-7">
                                            {week.map((day, di) => {
                                                if (!day) {
                                                    return (
                                                        <div
                                                            key={`empty-${wi}-${di}`}
                                                            role="gridcell"
                                                            aria-disabled="true"
                                                            className="min-h-16 border-b border-r border-slate-100 bg-slate-50/60 last:border-r-0 sm:min-h-20 md:min-h-28"
                                                        />
                                                    );
                                                }

                                                const key = `${monthPrefix}${String(day).padStart(2, '0')}`;
                                                const dayEvents = eventsByDate.get(key) ?? [];
                                                const isToday = key === todayKey;
                                                const isSelected = selectedDate === key;
                                                const isStreakDay = isReviewee && !streakLoading && activeDays.includes(key);
                                                const isSnowDay = isReviewee && !streakLoading && !isStreakDay && snowDates.includes(key);
                                                const visibleEvents = dayEvents.slice(0, 3);
                                                const overflow = dayEvents.length - visibleEvents.length;
                                                const dateLabel = new Date(viewYear, viewMonth - 1, day).toLocaleDateString('en-US', {
                                                    weekday: 'long',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                });
                                                const isLastRow = wi === weeks.length - 1;

                                                return (
                                                    <div
                                                        key={key}
                                                        role="gridcell"
                                                        data-date={key}
                                                        tabIndex={tabbableDate === key ? 0 : -1}
                                                        aria-selected={isSelected}
                                                        aria-label={`${dateLabel}${isToday ? ', today' : ''}`}
                                                        onClick={() => selectDay(key)}
                                                        onFocus={() => setFocusedDate(key)}
                                                        className={cn(
                                                            'relative flex min-h-16 cursor-pointer flex-col border-r border-slate-100 p-1.5 text-left transition-colors focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:min-h-20 md:min-h-28 md:p-2 last:border-r-0',
                                                            !isLastRow && 'border-b',
                                                            isSelected
                                                                ? 'bg-primary/[0.04] ring-2 ring-inset ring-primary/35'
                                                                : 'bg-white hover:bg-slate-50/80',
                                                        )}
                                                    >
                                                        <div className="mb-1 flex items-center justify-between gap-1">
                                                            <span
                                                                className={cn(
                                                                    'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                                                                    isToday ? 'bg-primary text-white' : 'text-slate-700',
                                                                )}
                                                            >
                                                                {day}
                                                            </span>
                                                            <span className="flex items-center gap-0.5">
                                                                {isStreakDay && (
                                                                    <span role="img" aria-label="Studied" title="Studied" className="inline-flex">
                                                                        <Flame size={12} className="text-streak-ember-deep" aria-hidden="true" />
                                                                    </span>
                                                                )}
                                                                {isSnowDay && (
                                                                    <span role="img" aria-label="Snow Day" title="Snow Day" className="inline-flex">
                                                                        <Snowflake size={12} className="text-streak-frost-deep" aria-hidden="true" />
                                                                    </span>
                                                                )}
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-col gap-0.5">
                                                            {visibleEvents.map((ev) => (
                                                                <button
                                                                    key={ev.id}
                                                                    type="button"
                                                                    tabIndex={-1}
                                                                    title={`${ev.title} — ${EVENT_LABEL[ev.type]}`}
                                                                    aria-label={`${ev.title}, ${EVENT_LABEL[ev.type]}`}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        openDayDetail(key);
                                                                    }}
                                                                    className={cn(
                                                                        'flex w-full items-center gap-1 rounded px-1 py-0.5 text-left text-xs font-medium leading-tight transition-opacity hover:opacity-90',
                                                                        EVENT_BAR[ev.type],
                                                                    )}
                                                                >
                                                                    <EventGlyph type={ev.type} size={12} className="shrink-0" />
                                                                    <span className="hidden truncate md:inline">{ev.title}</span>
                                                                </button>
                                                            ))}
                                                            {overflow > 0 && (
                                                                <span className="pl-1 text-xs font-medium leading-tight text-slate-500">
                                                                    +{overflow} more
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ))}
                                </div>
                                {loading && (
                                    <div role="status" className="flex items-center justify-center gap-2 border-t border-slate-100 bg-slate-50/60 px-3 py-2 text-xs text-slate-500">
                                        <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                                        Loading events…
                                    </div>
                                )}
                            </section>

                            {/* Mobile Agenda view */}
                            {mobileView === 'agenda' && (
                                <section aria-label="Month agenda" className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:hidden">
                                    <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                                        {MONTH_NAMES[viewMonth - 1]} agenda
                                    </h2>
                                    {loading ? (
                                        <div role="status" className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
                                            <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Loading events…
                                        </div>
                                    ) : hasError ? (
                                        <p className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-6 text-center text-xs text-slate-500">
                                            Events unavailable. Use Retry above.
                                        </p>
                                    ) : monthAgenda.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center px-2 py-8 text-center">
                                            <CalendarDays size={20} className="mb-2 text-slate-400" strokeWidth={1.6} aria-hidden="true" />
                                            <p className="text-sm font-medium text-slate-600">A quiet month</p>
                                            <p className="mt-1 text-xs text-slate-500">Nothing scheduled yet — check another month or add an event.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {monthAgenda.map((group) => {
                                                const d = parseDateKey(group.date);
                                                return (
                                                    <div key={group.date}>
                                                        <div className="mb-1 flex items-center justify-between gap-2 px-0.5">
                                                            <p className="text-xs font-semibold text-slate-800">
                                                                {d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                                            </p>
                                                            {group.date === todayKey && (
                                                                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">Today</span>
                                                            )}
                                                        </div>
                                                        <div className="space-y-1.5">
                                                            {group.items.map((ev) => (
                                                                <EventRow key={ev.id} event={ev} onOpen={() => openDayDetail(ev.date)} />
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </section>
                            )}
                        </div>

                        {/* Selected-day panel: side on lg+, stacked below on smaller screens */}
                        <aside className={cn('min-w-0', mobileView === 'agenda' && 'hidden md:block')}>
                            <section aria-label="Selected day" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                                {selectedDate ? (() => {
                                    const d = parseDateKey(selectedDate);
                                    const isToday = selectedDate === todayKey;
                                    const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
                                    return (
                                        <header className="mb-3 space-y-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-xs font-medium text-slate-500">
                                                    {isToday && selectedDayStatus !== 'today' ? `Today · ${weekday}` : weekday}
                                                </p>
                                                {selectedDayStatus && <DayStatusBadge status={selectedDayStatus} />}
                                            </div>
                                            <h2 className="text-base font-semibold leading-tight text-slate-900">
                                                {d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                            </h2>
                                        </header>
                                    );
                                })() : (
                                    <h2 className="mb-3 text-base font-semibold text-slate-900">Selected day</h2>
                                )}

                                {loading ? (
                                    <div role="status" className="flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-5 text-xs text-slate-500">
                                        <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Loading events…
                                    </div>
                                ) : hasError ? (
                                    <div className="rounded-lg bg-slate-50 px-4 py-5">
                                        <p className="text-sm font-medium text-slate-700">Events unavailable</p>
                                        <p className="mt-0.5 text-xs text-slate-500">Retry above to load this day's events.</p>
                                    </div>
                                ) : selectedEvents.length === 0 ? (
                                    <div className="flex items-start gap-3 rounded-lg bg-slate-50 px-4 py-4">
                                        <CalendarDays size={18} className="mt-0.5 shrink-0 text-slate-400" strokeWidth={1.6} aria-hidden="true" />
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-slate-700">Nothing scheduled</p>
                                            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                                                {selectedDate && selectedDate < todayKey
                                                    ? 'A clear day in the books.'
                                                    : 'A clear day — enjoy the breathing room.'}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {selectedEvents.map((ev) => (
                                            <EventRow key={ev.id} event={ev} onOpen={() => openDayDetail(ev.date)} />
                                        ))}
                                    </div>
                                )}

                                {canManage && selectedDate && !loading && !hasError && (
                                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-9 flex-1 gap-1.5 rounded-lg text-xs font-medium md:h-8"
                                            onClick={() => openNewExam(parseDateKey(selectedDate))}
                                        >
                                            <Plus size={12} aria-hidden="true" /> Add exam
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-9 flex-1 gap-1.5 rounded-lg text-xs font-medium md:h-8"
                                            onClick={() => openNewConference(parseDateKey(selectedDate))}
                                        >
                                            <Plus size={12} aria-hidden="true" /> Add conference
                                        </Button>
                                    </div>
                                )}
                            </section>
                        </aside>
                    </div>
                </div>
            </div>

            {/* ── Day Detail Sheet ───────────────────────────────────────── */}
            <Sheet open={!!detailDate} onOpenChange={(open) => { if (!open) setDetailDate(null); }}>
                <SheetContent className="flex w-full flex-col border-l border-slate-200 bg-white p-0 shadow-xl sm:max-w-md">
                    <SheetHeader className="shrink-0 border-b border-slate-100 px-5 pb-4 pt-5">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                {detailDate && (() => {
                                    const d = parseDateKey(detailDate);
                                    return (
                                        <>
                                            <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                                                {d.toLocaleDateString('en-US', { weekday: 'long' })}
                                            </p>
                                            <SheetTitle className="text-xl font-semibold leading-tight text-slate-900">
                                                {d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                            </SheetTitle>
                                        </>
                                    );
                                })()}
                            </div>
                            {detailEvents.length > 0 && (
                                <span className="mt-1 shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                                    {detailEvents.length} event{detailEvents.length !== 1 ? 's' : ''}
                                </span>
                            )}
                        </div>
                    </SheetHeader>

                    <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4">
                        {detailEvents.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100">
                                    <CalendarDays size={24} className="text-slate-500" strokeWidth={1.5} aria-hidden="true" />
                                </div>
                                <p className="text-sm font-semibold text-slate-600">Nothing scheduled</p>
                                <p className="mt-1 text-xs text-slate-500">This day is clear</p>
                                {canManage && detailDate && (
                                    <div className="mt-5 flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="rounded-lg text-xs"
                                            onClick={() => {
                                                openNewExam(parseDateKey(detailDate));
                                                setDetailDate(null);
                                            }}
                                        >
                                            <Plus size={12} className="mr-1.5" aria-hidden="true" /> Schedule exam
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="rounded-lg text-xs"
                                            onClick={() => {
                                                openNewConference(parseDateKey(detailDate));
                                                setDetailDate(null);
                                            }}
                                        >
                                            <Plus size={12} className="mr-1.5" aria-hidden="true" /> Schedule conference
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            detailEvents.map((ev) => (
                                <EventCard
                                    key={ev.id}
                                    event={ev}
                                    canManage={canManage}
                                    onEditConference={(id) => {
                                        setDetailDate(null);
                                        setTimeout(() => openEditConference(id), 150);
                                    }}
                                    onDeleteConference={(id, title) => {
                                        setDeleteConferenceId(id);
                                        setDeleteConferenceTitle(title);
                                    }}
                                />
                            ))
                        )}
                    </div>

                    {canManage && detailEvents.length > 0 && detailDate && (
                        <div className="shrink-0 border-t border-slate-100 px-4 py-3.5">
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary"
                                    onClick={() => {
                                        openNewExam(parseDateKey(detailDate));
                                        setDetailDate(null);
                                    }}
                                >
                                    <Plus size={12} aria-hidden="true" /> Add exam
                                </button>
                                <button
                                    type="button"
                                    className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary"
                                    onClick={() => {
                                        openNewConference(parseDateKey(detailDate));
                                        setDetailDate(null);
                                    }}
                                >
                                    <Plus size={12} aria-hidden="true" /> Add conference
                                </button>
                            </div>
                        </div>
                    )}
                </SheetContent>
            </Sheet>

            {/* ── Exam Schedule Dialog ────────────────────────────────────── */}
            <ExamScheduleDialog
                open={!!examDialogDate}
                onOpenChange={(o) => { if (!o) setExamDialogDate(null); }}
                prefillDate={examDialogDate}
                onCreated={() => { void eventsQuery.refetch(); }}
            />

            {/* ── Conference Wizard ──────────────────────────────────────── */}
            <Dialog open={wizardOpen} onOpenChange={open => { if (!open) setWizardOpen(false); }}>
                <DialogContent className="rounded-xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-semibold text-slate-900">
                            {editingConferenceId ? 'Edit Conference' : 'New Conference'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                            {editingConferenceId
                                ? 'Update conference details below.'
                                : 'Schedule a video conference for students.'}
                        </DialogDescription>
                    </DialogHeader>

                    <StepIndicator current={wizardStep} />

                    {/* Step 1 – Date */}
                    {wizardStep === 1 && (
                        <div className="flex flex-col items-center gap-2">
                            <Calendar
                                mode="single"
                                selected={wizard.date}
                                onSelect={d => setWizard(w => ({ ...w, date: d }))}
                                className="rounded-xl border border-slate-100 shadow-sm"
                            />
                            {wizardErrors.date && <p className="text-xs text-rose-500">{wizardErrors.date}</p>}
                        </div>
                    )}

                    {/* Step 2 – Time */}
                    {wizardStep === 2 && (
                        <div className="space-y-4">
                            <TimeSelect label="Start Time" value={wizard.startTime} onChange={v => setWizard(w => ({ ...w, startTime: v }))} />
                            {wizardErrors.startTime && <p className="-mt-2 text-xs text-rose-500">{wizardErrors.startTime}</p>}
                            <TimeSelect label="End Time" value={wizard.endTime} onChange={v => setWizard(w => ({ ...w, endTime: v }))} />
                            {wizardErrors.endTime && <p className="-mt-2 text-xs text-rose-500">{wizardErrors.endTime}</p>}
                            {wizard.startTime && wizard.endTime && wizard.endTime > wizard.startTime && (
                                <div className="flex items-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">
                                    <Clock size={12} className="shrink-0 text-slate-500" aria-hidden="true" />
                                    <span className="text-xs text-slate-500">Duration:</span>
                                    <span className="text-xs font-semibold text-slate-800">{calcDuration(wizard.startTime, wizard.endTime)}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Step 3 – Details */}
                    {wizardStep === 3 && (
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="conf-title" className="text-xs font-medium text-slate-600">Conference Title</Label>
                                <Input
                                    id="conf-title"
                                    placeholder="e.g. LET Review Session Q1"
                                    value={wizard.title}
                                    onChange={e => setWizard(w => ({ ...w, title: e.target.value }))}
                                    className="h-9 rounded-lg text-sm"
                                />
                                {wizardErrors.title && <p className="text-xs text-rose-500">{wizardErrors.title}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="conf-link" className="text-xs font-medium text-slate-600">Meeting Link</Label>
                                <div className="relative">
                                    <LinkIcon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <Input
                                        id="conf-link"
                                        placeholder="https://meet.google.com/..."
                                        value={wizard.meetingLink}
                                        onChange={e => setWizard(w => ({ ...w, meetingLink: e.target.value }))}
                                        className="h-9 rounded-lg pl-8 text-sm"
                                    />
                                </div>
                                {wizardErrors.meetingLink && <p className="text-xs text-rose-500">{wizardErrors.meetingLink}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="conf-recording-link" className="text-xs font-medium text-slate-600">
                                    Recording Link <span className="font-normal text-slate-500">(optional)</span>
                                </Label>
                                <div className="relative">
                                    <LinkIcon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <Input
                                        id="conf-recording-link"
                                        placeholder="https://drive.google.com/..."
                                        value={wizard.recordingLink}
                                        onChange={e => setWizard(w => ({ ...w, recordingLink: e.target.value }))}
                                        className="h-9 rounded-lg pl-8 text-sm"
                                    />
                                </div>
                                {wizardErrors.recordingLink && <p className="text-xs text-rose-500">{wizardErrors.recordingLink}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="conf-desc" className="text-xs font-medium text-slate-600">
                                    Description <span className="font-normal text-slate-500">(optional)</span>
                                </Label>
                                <Textarea
                                    id="conf-desc"
                                    placeholder="Brief description of the session..."
                                    rows={3}
                                    value={wizard.description}
                                    onChange={e => setWizard(w => ({ ...w, description: e.target.value }))}
                                    className="resize-none rounded-lg text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-slate-600">Program Track</p>
                                <label className="flex cursor-pointer select-none items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={wizard.allPrograms}
                                        onChange={e => setWizard(w => ({ ...w, allPrograms: e.target.checked, programTracks: [] }))}
                                        className="rounded border-slate-300"
                                    />
                                    <span className="text-sm font-medium text-slate-700">All Programs</span>
                                </label>
                                {!wizard.allPrograms && (
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                        {PROGRAM_TRACKS.map(pt => (
                                            <button
                                                key={pt.id}
                                                type="button"
                                                onClick={() => setWizard(w => ({
                                                    ...w,
                                                    programTracks: w.programTracks.includes(pt.id)
                                                        ? w.programTracks.filter(x => x !== pt.id)
                                                        : [...w.programTracks, pt.id],
                                                }))}
                                                className={cn(
                                                    'rounded-full border px-2.5 py-1 text-xs font-medium transition-all',
                                                    wizard.programTracks.includes(pt.id)
                                                        ? 'border-primary bg-primary text-white shadow-sm'
                                                        : 'border-slate-200 bg-white text-slate-600 hover:border-primary/50 hover:text-primary',
                                                )}
                                            >
                                                {pt.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {wizardErrors.programTracks && (
                                    <p className="text-xs text-rose-500">{wizardErrors.programTracks}</p>
                                )}
                            </div>
                        </div>
                    )}

                    <DialogFooter className="flex items-center justify-between gap-2 pt-1">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-slate-500 hover:text-slate-700"
                            onClick={() => {
                                if (wizardStep > 1) setWizardStep(s => s - 1);
                                else setWizardOpen(false);
                            }}
                        >
                            {wizardStep === 1 ? 'Cancel' : <><ChevronLeft size={13} className="mr-1" aria-hidden="true" />Back</>}
                        </Button>
                        <Button
                            size="sm"
                            className="min-w-24 rounded-lg text-xs"
                            onClick={handleWizardNext}
                            disabled={wizardSaving}
                        >
                            {wizardSaving
                                ? <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                                : wizardStep < 3
                                    ? <>Continue <ChevronRight size={13} className="ml-1" aria-hidden="true" /></>
                                    : editingConferenceId ? 'Save Changes' : 'Create'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ── Delete Confirm ─────────────────────────────────────────── */}
            <Dialog open={!!deleteConferenceId} onOpenChange={open => { if (!open) setDeleteConferenceId(null); }}>
                <DialogContent className="rounded-xl sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle className="text-sm font-semibold text-slate-900">Delete Conference</DialogTitle>
                        <DialogDescription className="text-sm leading-relaxed text-slate-500">
                            <span className="font-semibold text-slate-700">{deleteConferenceTitle}</span> will be permanently removed. This cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button variant="outline" size="sm" className="rounded-lg text-xs" onClick={() => setDeleteConferenceId(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" size="sm" className="rounded-lg text-xs" onClick={handleDeleteConference} disabled={deleting}>
                            {deleting ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : 'Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ── Streak sheet + start modal (reviewees only) ────────────── */}
            {isReviewee && (
                <>
                    <StreakSheet
                        open={streakSheetOpen}
                        onOpenChange={setStreakSheetOpen}
                        onStartStreak={() => {
                            setStreakSheetOpen(false);
                            setStartStreakOpen(true);
                        }}
                    />
                    <StartStreakModal
                        open={startStreakOpen}
                        onOpenChange={setStartStreakOpen}
                        onSelect={handleStreakChoice}
                        title={streakState === 'ENDED' ? 'Start again' : undefined}
                        description={streakState === 'ENDED'
                            ? `Your best is still ${longestStreak} ${longestStreak === 1 ? 'day' : 'days'}. Pick one small action — it all counts.`
                            : undefined}
                    />
                </>
            )}
        </div>
    );
};

/* ────────────────────────────────────────────────────────────────────────── */
/* EventCard                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */

interface EventCardProps {
    event: CalendarEvent;
    canManage: boolean;
    onEditConference: (id: string) => void;
    onDeleteConference: (id: string, title: string) => void;
}

const EventCard: React.FC<EventCardProps> = ({
    event,
    canManage,
    onEditConference,
    onDeleteConference,
}) => {
    const conferenceId = event.type === 'conference'
        ? (event.meta?.conferenceId as string)
        : undefined;

    return (
        <div className={cn(
            'rounded-xl border-l-[3px] border border-slate-100 bg-white p-3.5 shadow-sm space-y-2',
            EVENT_ACCENT[event.type],
        )}>
            {/* Header row */}
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                    <span className={cn(
                        'w-7 h-7 rounded-lg flex items-center justify-center shrink-0',
                        EVENT_ICON_COLOR[event.type],
                    )}>
                        <EventGlyph type={event.type} size={14} />
                    </span>
                    <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-slate-900 truncate leading-tight">{event.title}</p>
                        {event.time && (
                            <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                                <Clock size={12} />
                                {formatTime(event.time)}
                                {event.type === 'conference' && event.meta?.endAt ? (
                                    <> – {formatTime(
                                        (() => {
                                            const d = new Date(event.meta.endAt as string);
                                            return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
                                        })()
                                    )}</>
                                ) : null}
                            </p>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-0.5 shrink-0">
                    {event.type === 'conference' && safeExternalUrl(event.meta?.meetingLink) ? (
                        <a
                            href={safeExternalUrl(event.meta?.meetingLink)!}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Join meeting"
                            title="Join meeting"
                            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-primary hover:bg-primary/8 transition-colors"
                        >
                            <ExternalLink size={14} />
                        </a>
                    ) : null}
                    {event.type === 'conference' && safeExternalUrl(event.meta?.recordingLink) ? (
                        <a
                            href={safeExternalUrl(event.meta?.recordingLink)!}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="View recording"
                            title="View recording"
                            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-primary hover:bg-primary/8 transition-colors"
                        >
                            <Video size={14} />
                        </a>
                    ) : null}
                    {event.type === 'conference' && canManage && conferenceId && (
                        <>
                            <button
                                type="button"
                                onClick={() => onEditConference(conferenceId)}
                                aria-label="Edit conference"
                                title="Edit conference"
                                className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-primary hover:bg-primary/8 transition-colors"
                            >
                                <Pencil size={14} />
                            </button>
                            <button
                                type="button"
                                onClick={() => onDeleteConference(conferenceId, event.title)}
                                aria-label="Delete conference"
                                title="Delete conference"
                                className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                            >
                                <Trash2 size={14} />
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Conference meta */}
            {event.type === 'conference' && (
                <div className="space-y-1">
                    {event.meta?.host ? (
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                            <Users size={12} /> Hosted by {String(event.meta.host)}
                        </p>
                    ) : null}
                    {event.meta?.programTrack ? (
                        <Badge className="text-[11px] bg-violet-50 text-violet-600 border-violet-200 border h-5 px-1.5">
                            {String(event.meta.programTrack)}
                        </Badge>
                    ) : null}
                    {event.meta?.description ? (
                        <p className="text-xs text-slate-500 leading-relaxed">{String(event.meta.description)}</p>
                    ) : null}
                    {safeExternalUrl(event.meta?.recordingLink) ? (
                        <a
                            href={safeExternalUrl(event.meta?.recordingLink)!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-violet-600 hover:text-violet-700 hover:underline inline-flex items-center gap-1"
                        >
                            <ExternalLink size={12} /> View recording
                        </a>
                    ) : null}
                </div>
            )}

            {/* Exam meta */}
            {(event.type === 'exam_start' || event.type === 'exam_deadline') && event.meta?.subject ? (
                <p className="text-xs text-slate-500 flex items-center gap-1">
                    <FileText size={12} /> {String(event.meta.subject)}
                </p>
            ) : null}

        </div>
    );
};

export default CalendarPage;

