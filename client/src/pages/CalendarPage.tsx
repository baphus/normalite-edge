/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck — full rewrite, lint pass separately
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Plus,
    Video,
    FileText,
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { ExamScheduleDialog } from '@/components/calendar/ExamScheduleDialog';
import { PROGRAM_TRACKS } from '@/components/calendar/programTracks';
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

const eventIcon: Record<EventType, React.ReactNode> = {
    exam_start:    <FileText size={13} />,
    exam_deadline: <FileText size={13} />,
    conference:    <Video size={13} />,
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

const CalendarPage: React.FC = () => {
    const { user } = useAuth();
    const canManage = user?.role === 'ADMIN' || user?.role === 'REVIEWER';

    const today = new Date();
    const [viewYear, setViewYear] = useState(today.getFullYear());
    const [viewMonth, setViewMonth] = useState(today.getMonth() + 1); // 1-indexed

    // Day detail sheet
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [mobileAgendaDate, setMobileAgendaDate] = useState<string | null>(null);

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
    const { streakCount, longestStreak, activeDays } = useStreakContext();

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

    /* ── Calendar grid ──────────────────────────────────────────────────── */
    const firstDay = new Date(viewYear, viewMonth - 1, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: (number | null)[] = [
        ...Array(firstDay).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    // Pad to full weeks
    while (cells.length % 7 !== 0) cells.push(null);

    const eventsByDate = new Map<string, CalendarEvent[]>();
    for (const ev of events) {
        if (!eventsByDate.has(ev.date)) eventsByDate.set(ev.date, []);
        eventsByDate.get(ev.date)!.push(ev);
    }

    /* ── Month navigation ───────────────────────────────────────────────── */
    const prevMonth = () => {
        if (viewMonth === 1) { setViewYear(y => y - 1); setViewMonth(12); }
        else setViewMonth(m => m - 1);
    };

    const nextMonth = () => {
        if (viewMonth === 12) { setViewYear(y => y + 1); setViewMonth(1); }
        else setViewMonth(m => m + 1);
    };

    const goToToday = () => {
        setViewYear(today.getFullYear());
        setViewMonth(today.getMonth() + 1);
    };

    /* ── Selected day events ────────────────────────────────────────────── */
    const selectedEvents = selectedDate ? (eventsByDate.get(selectedDate) ?? []) : [];

    const sortedEvents = useMemo(() => [...events].sort((a, b) => {
        const dc = a.date.localeCompare(b.date);
        if (dc !== 0) return dc;
        return (a.time ?? '').localeCompare(b.time ?? '');
    }), [events]);

    const groupedEvents = useMemo<{ date: string; items: CalendarEvent[] }[]>(() => {
        const grouped: { date: string; items: CalendarEvent[] }[] = [];
        for (const ev of sortedEvents) {
            const last = grouped[grouped.length - 1];
            if (last && last.date === ev.date) last.items.push(ev);
            else grouped.push({ date: ev.date, items: [ev] });
        }
        return grouped;
    }, [sortedEvents]);

    const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const monthPrefix = `${viewYear}-${String(viewMonth).padStart(2, '0')}-`;
    const hasMonthEvents = events.some((ev) => ev.date.startsWith(monthPrefix));
    const mobileAgendaEvents = mobileAgendaDate ? (eventsByDate.get(mobileAgendaDate) ?? []) : [];

    useEffect(() => {
        const todayInMonth = todayKey.startsWith(monthPrefix) ? todayKey : null;
        const firstEventDate = groupedEvents.find((group) => group.date.startsWith(monthPrefix))?.date ?? null;
        const defaultDate = `${monthPrefix}01`;

        void Promise.resolve().then(() => {
            setMobileAgendaDate((current) => {
                if (current && current.startsWith(monthPrefix)) return current;
                return todayInMonth || firstEventDate || defaultDate;
            });
        });
    }, [groupedEvents, monthPrefix, todayKey]);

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
        else handleWizardSubmit();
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
            // Remove from selected view if needed
            setSelectedDate(d => d);
        } catch { /* ignore */ }
        finally { setDeleting(false); }
    };

    /* ── Render ─────────────────────────────────────────────────────────── */
    return (
        <div className="flex flex-col h-full overflow-hidden">

            {/* ── Toolbar ─────────────────────────────────────────────── */}
            <div className="hidden md:flex shrink-0 flex-wrap items-center justify-between gap-2 px-3 sm:px-4 lg:px-6 py-2 bg-white border-b border-slate-200/80">
                {/* Left: nav controls */}
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-wrap">
                    <button
                        onClick={goToToday}
                        className="h-7 px-2.5 sm:px-3 rounded-lg border border-slate-200 text-[11px] sm:text-xs font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-sm"
                    >
                        Today
                    </button>
                    <div className="flex items-center">
                        <button
                            onClick={prevMonth}
                            aria-label="Previous month"
                            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                            <ChevronLeft size={15} />
                        </button>
                        <button
                            onClick={nextMonth}
                            aria-label="Next month"
                            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                            <ChevronRight size={15} />
                        </button>
                    </div>
                    <h1 className="text-[18px] font-semibold text-slate-900 tracking-tight truncate">
                        {MONTH_NAMES[viewMonth - 1]}{' '}
                        <span className="text-slate-500 font-normal">{viewYear}</span>
                    </h1>
                    {loading && <Loader2 size={13} className="text-slate-500 animate-spin ml-1" />}
                </div>

                {/* Right: legend + action */}
                <div className="flex items-center gap-2 sm:gap-5 ml-auto">
                    <div className="hidden md:flex items-center gap-4">
                        {([
                            ['bg-blue-500', 'Exam Opens'],
                            ['bg-rose-500', 'Exam Closes'],
                            ['bg-violet-500', 'Conference'],
                        ] as [string, string][]).map(([bg, label]) => (
                            <span key={label} className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                <span className={cn('w-2 h-2 rounded-full shrink-0', bg)} />
                                {label}
                            </span>
                        ))}
                    </div>
                    {canManage && (
                        <>
                            <Button
                                size="sm"
                                className="h-7 gap-1.5 text-[11px] sm:text-xs font-medium px-2.5 sm:px-3 rounded-lg shadow-sm"
                                onClick={() => openNewExam()}
                            >
                                <Plus size={12} />
                                Exam
                            </Button>
                            <Button
                                size="sm"
                                className="h-7 gap-1.5 text-[11px] sm:text-xs font-medium px-2.5 sm:px-3 rounded-lg shadow-sm"
                                onClick={() => openNewConference()}
                            >
                                <Plus size={12} />
                                Conference
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* ── Calendar ────────────────────────────────────────────── */}
            <div className="flex-1 overflow-auto">
                {/* Streak Banner */}
                {streakCount > 0 && (
                    <div className="flex items-center gap-3 px-4 py-2 bg-orange-50 border-b border-orange-100">
                        <div className="flex items-center gap-1.5">
                            <Flame size={14} className="text-orange-500" />
                            <span className="text-xs font-semibold text-orange-700">
                                {streakCount} day streak
                            </span>
                        </div>
                        <span className="text-xs text-orange-500">
                            Best: {longestStreak}
                        </span>
                        {/* Show fire icons for active days in current week */}
                        <div className="flex items-center gap-1 ml-auto">
                            {(() => {
                                const today = new Date();
                                const startOfWeek = new Date(today);
                                startOfWeek.setDate(today.getDate() - today.getDay());
                                return Array.from({ length: 7 }, (_, i) => {
                                    const d = new Date(startOfWeek);
                                    d.setDate(startOfWeek.getDate() + i);
                                    const dateStr = d.toISOString().split('T')[0];
                                    const isActive = activeDays.includes(dateStr);
                                    return (
                                        <div
                                            key={i}
                                            className={`h-4 w-4 rounded-full flex items-center justify-center ${
                                                isActive ? 'bg-orange-100' : 'bg-transparent'
                                            }`}
                                        >
                                            {isActive && <Flame size={8} className="text-orange-500" />}
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    </div>
                )}

                {/* Mobile: Apple-style month + daily agenda */}
                <div className="md:hidden border-t border-slate-200/70 bg-white">
                    <div className="m-3 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                        <div className="px-3 pt-3 pb-2 border-b border-slate-100">
                            <div className="flex items-center justify-between">
                                <button
                                    onClick={prevMonth}
                                    className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                    aria-label="Previous month"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <div className="text-center">
                                    <h1 className="text-[18px] font-semibold text-slate-900 tracking-tight leading-tight">
                                        {MONTH_NAMES[viewMonth - 1]}
                                    </h1>
                                    <p className="text-xs font-semibold text-slate-500">{viewYear}</p>
                                </div>
                                <div className="flex items-center gap-1">
                                    {canManage && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const dateStr = mobileAgendaDate ?? todayKey;
                                                const [y, mo, d] = dateStr.split('-').map(Number);
                                                openNewExam(new Date(y, mo - 1, d));
                                            }}
                                            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-primary hover:bg-primary/8 transition-colors"
                                            aria-label="Add exam"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    )}
                                    <button
                                        onClick={nextMonth}
                                        className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                        aria-label="Next month"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                            <div className="mt-2 grid grid-cols-7">
                                {DAYS_OF_WEEK.map((d) => (
                                    <span key={d} className="text-center text-[11px] font-semibold text-slate-500 py-1">
                                        {d.slice(0, 3)}
                                    </span>
                                ))}
                            </div>
                            <div className="grid grid-cols-7 gap-y-1 py-1">
                                {cells.map((day, idx) => {
                                    if (!day) {
                                        return <span key={`m-empty-${idx}`} className="h-10" />;
                                    }

                                    const dateKey = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                                    const dayEvents = eventsByDate.get(dateKey) ?? [];
                                    const isToday = dateKey === todayKey;
                                    const isSelected = dateKey === mobileAgendaDate;
                                    const isStreakDay = activeDays.includes(dateKey);

                                    return (
                                        <button
                                            key={dateKey}
                                            type="button"
                                            onClick={() => setMobileAgendaDate(dateKey)}
                                            className="h-10 flex flex-col items-center justify-center"
                                        >
                                            <span className="inline-flex items-center gap-0.5">
                                                <span className={cn(
                                                    'h-6 min-w-6 px-1 rounded-full inline-flex items-center justify-center text-[12px] font-semibold',
                                                    isSelected
                                                        ? 'bg-slate-900 text-white'
                                                        : isToday
                                                            ? 'bg-primary/10 text-primary'
                                                            : 'text-slate-700',
                                                )}>
                                                    {day}
                                                </span>
                                                {isStreakDay && (
                                                    <Flame size={9} className="text-orange-500" aria-label="Streak day" />
                                                )}
                                            </span>
                                            <span className="mt-0.5 flex items-center gap-0.5 h-1.5">
                                                {dayEvents.slice(0, 3).map((ev) => (
                                                    <span
                                                        key={`${dateKey}-${ev.id}`}
                                                        className={cn(
                                                            'h-1 w-1 rounded-full',
                                                            ev.type === 'exam_start' && 'bg-blue-500',
                                                            ev.type === 'exam_deadline' && 'bg-rose-500',
                                                            ev.type === 'conference' && 'bg-violet-500',
                                                        )}
                                                    />
                                                ))}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="px-3 py-3 bg-slate-50/65 border-t border-slate-100">
                            {mobileAgendaDate && (() => {
                                const d = new Date(mobileAgendaDate + 'T00:00:00');
                                const isToday = mobileAgendaDate === todayKey;
                                return (
                                    <div className="flex items-center justify-between mb-2">
                                        <div>
                                            <p className="text-xs font-semibold text-slate-800 leading-tight">
                                                {d.toLocaleDateString('en-US', { weekday: 'long' })}
                                            </p>
                                            <p className="text-xs text-slate-500 leading-tight">
                                                {d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                            </p>
                                        </div>
                                        {isToday && (
                                            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">Today</span>
                                        )}
                                    </div>
                                );
                            })()}

                            {!hasMonthEvents ? (
                                <div className="flex flex-col items-center justify-center py-10 text-center px-2">
                                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mb-3">
                                        <CalendarDays size={20} className="text-slate-500" strokeWidth={1.6} />
                                    </div>
                                    <p className="text-sm font-semibold text-slate-500">No events this month</p>
                                    <p className="text-xs text-slate-500 mt-1">Try adding a conference or checking another month.</p>
                                </div>
                            ) : mobileAgendaEvents.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-200 bg-white px-3 py-6 text-center">
                                    <p className="text-xs font-semibold text-slate-500">No events on this date.</p>
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    {mobileAgendaEvents.map((ev) => (
                                        <button
                                            key={ev.id}
                                            type="button"
                                            onClick={() => setSelectedDate(mobileAgendaDate)}
                                            className="w-full rounded-xl border border-slate-100 bg-white px-3 py-2.5 text-left shadow-sm"
                                        >
                                            <div className="flex items-start gap-2.5">
                                                <span className={cn(
                                                    'mt-1 h-2 w-2 rounded-full shrink-0',
                                                    ev.type === 'exam_start' && 'bg-blue-500',
                                                    ev.type === 'exam_deadline' && 'bg-rose-500',
                                                    ev.type === 'conference' && 'bg-violet-500',
                                                )} />
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-[13px] font-semibold text-slate-900 leading-tight truncate">{ev.title}</p>
                                                    <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                                                        {ev.time && (
                                                            <span className="text-xs font-medium text-slate-500 inline-flex items-center gap-1">
                                                                <Clock size={12} className="shrink-0" />
                                                                {formatTime(ev.time)}
                                                            </span>
                                                        )}
                                                        <span className={cn(
                                                            'text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full',
                                                            ev.type === 'exam_start' && 'bg-blue-50 text-blue-600',
                                                            ev.type === 'exam_deadline' && 'bg-rose-50 text-rose-600',
                                                            ev.type === 'conference' && 'bg-violet-50 text-violet-600',
                                                        )}>
                                                            {EVENT_LABEL[ev.type]}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Month grid for tablet/desktop */}
                <div className="hidden md:block">
                    <div className="overflow-x-auto">
                        <div className="min-w-180">
                            {/* Sticky weekday header */}
                            <div className="grid grid-cols-7 bg-white border-b border-slate-200/80 sticky top-0 z-10">
                                {DAYS_OF_WEEK.map((d) => (
                                    <div
                                        key={d}
                                        className="py-2.5 text-center text-[11px] font-semibold uppercase tracking-widest text-slate-500"
                                    >
                                        {d}
                                    </div>
                                ))}
                            </div>

                            {/* Grid */}
                            <div className="grid grid-cols-7 divide-x divide-y divide-slate-200/80 border-b border-slate-200/80">
                                {cells.map((day, idx) => {
                                    if (!day) {
                                        return (
                                            <div
                                                key={`empty-${idx}`}
                                                className="min-h-28 bg-slate-50/70"
                                            />
                                        );
                                    }

                                    const key = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                                    const dayEvents = eventsByDate.get(key) ?? [];
                                    const isToday =
                                        today.getFullYear() === viewYear &&
                                        today.getMonth() + 1 === viewMonth &&
                                        today.getDate() === day;
                                    const isSelected = selectedDate === key;
                                    const isWeekend = idx % 7 === 0 || idx % 7 === 6;
                                    const isStreakDay = activeDays.includes(key);

                                    const visibleEvents = dayEvents.slice(0, 3);
                                    const overflow = dayEvents.length - 3;

                                    return (
                                        <div
                                            key={key}
                                            onClick={() => setSelectedDate(isSelected ? null : key)}
                                            className={cn(
                                                'relative flex flex-col p-2 min-h-28 text-left transition-colors cursor-pointer',
                                                isSelected
                                                    ? 'bg-blue-50/80 ring-inset ring-2 ring-primary/25'
                                                    : isWeekend
                                                        ? 'bg-slate-50/70 hover:bg-slate-100/60'
                                                        : 'bg-white hover:bg-slate-50/80',
                                            )}
                                        >
                                            {/* Day number row */}
                                            <div className="flex items-center justify-between w-full mb-1">
                                                {canManage ? (
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <button
                                                                type="button"
                                                                aria-label="Add event"
                                                                title="Add event"
                                                                className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-primary hover:bg-primary/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 transition-all"
                                                                onClick={e => e.stopPropagation()}
                                                            >
                                                                <Plus size={11} />
                                                            </button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="start" className="w-36">
                                                            <DropdownMenuItem
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    openNewConference(new Date(viewYear, viewMonth - 1, day));
                                                                }}
                                                            >
                                                                <Video size={12} className="mr-1.5" />
                                                                Conference
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    openNewExam(new Date(viewYear, viewMonth - 1, day));
                                                                }}
                                                            >
                                                                <FileText size={12} className="mr-1.5" />
                                                                Exam
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                ) : <span />}
                                                <span className="flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        aria-pressed={isSelected}
                                                        aria-label={`Select ${MONTH_NAMES[viewMonth - 1]} ${day}, ${viewYear}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedDate(isSelected ? null : key);
                                                        }}
                                                        className={cn(
                                                            'text-[12px] font-semibold w-6 h-6 flex items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                                                            isToday
                                                                ? 'bg-primary text-white'
                                                                : isWeekend
                                                                    ? 'text-slate-500'
                                                                    : 'text-slate-700',
                                                        )}
                                                    >
                                                        {day}
                                                    </button>
                                                    {isStreakDay && (
                                                        <Flame size={11} className="text-orange-500 shrink-0" aria-label="Streak day" />
                                                    )}
                                                </span>
                                            </div>

                                            {/* Event bars */}
                                            <div className="flex flex-col gap-0.5 w-full mt-0.5">
                                                {visibleEvents.map(ev => (
                                                    <div
                                                        key={ev.id}
                                                        className={cn(
                                                            'flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold truncate leading-4',
                                                            EVENT_BAR[ev.type],
                                                        )}
                                                    >
                                                        <span className="truncate">{ev.title}</span>
                                                    </div>
                                                ))}
                                                {overflow > 0 && (
                                                    <span className="text-xs font-medium text-slate-500 pl-1.5">
                                                        +{overflow} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

            {/* ── Timeline (tablet/desktop) ─────────────────────────── */}
            {groupedEvents.length > 0 && (
                <div className="hidden md:block">
                    <div className="border-t border-slate-200/80 bg-white">
                        {/* Header */}
                        <div className="flex items-center justify-between px-3 sm:px-4 lg:px-6 pt-4 sm:pt-5 pb-3">
                            <div className="flex items-center gap-2">
                                <Clock3 size={14} className="text-slate-500" />
                                <h2 className="text-xs sm:text-[13px] font-semibold text-slate-800 tracking-tight">
                                    {MONTH_NAMES[viewMonth - 1]} Timeline
                                </h2>
                                <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                    {events.length} event{events.length !== 1 ? 's' : ''}
                                </span>
                            </div>
                        </div>

                        {/* Groups */}
                        <div className="px-3 sm:px-4 lg:px-6 pb-6 sm:pb-8 space-y-0">
                            {groupedEvents.map((group, gi) => {
                                const d = new Date(group.date + 'T00:00:00');
                                const isToday = group.date === todayKey;
                                const isPast = group.date < todayKey;
                                const isLast = gi === groupedEvents.length - 1;

                                return (
                                    <div key={group.date} className="flex gap-2.5 sm:gap-4">
                                        {/* Left: date label + vertical line */}
                                        <div className="flex flex-col items-center w-11 sm:w-14 shrink-0">
                                            <div className={cn(
                                                'flex flex-col items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl shrink-0 mt-1',
                                                isToday ? 'bg-primary text-white shadow-sm' : isPast ? 'bg-slate-100' : 'bg-slate-50 border border-slate-200',
                                            )}>
                                                <span className={cn(
                                                    'text-[11px] font-semibold uppercase tracking-wider leading-none',
                                                    isToday ? 'text-white/80' : 'text-slate-500',
                                                )}>
                                                    {d.toLocaleDateString('en-US', { weekday: 'short' })}
                                                </span>
                                                <span className={cn(
                                                    'text-[14px] sm:text-[17px] font-semibold leading-tight',
                                                    isToday ? 'text-white' : isPast ? 'text-slate-500' : 'text-slate-800',
                                                )}>
                                                    {d.getDate()}
                                                </span>
                                            </div>
                                            {!isLast && (
                                                <div className="w-px flex-1 bg-slate-200 mt-1.5 mb-0" style={{ minHeight: '12px' }} />
                                            )}
                                        </div>

                                        {/* Right: event cards */}
                                        <div className={cn('flex-1 min-w-0 py-1', !isLast && 'pb-4')}>
                                            <div className="space-y-1.5">
                                                {group.items.map(ev => (
                                                    <button
                                                        key={ev.id}
                                                        type="button"
                                                        onClick={() => setSelectedDate(group.date)}
                                                        className={cn(
                                                            'w-full flex flex-wrap sm:flex-nowrap items-start sm:items-center gap-2 sm:gap-3 px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl border text-left transition-all',
                                                            'hover:shadow-sm',
                                                            isPast
                                                                ? 'bg-slate-50 border-slate-100 opacity-60 hover:opacity-90'
                                                                : 'bg-white border-slate-100 shadow-sm hover:border-slate-200',
                                                        )}
                                                    >
                                                        {/* Color dot */}
                                                        <span className={cn(
                                                            'w-2 h-2 rounded-full shrink-0',
                                                            ev.type === 'exam_start'    && 'bg-blue-500',
                                                            ev.type === 'exam_deadline' && 'bg-rose-500',
                                                            ev.type === 'conference'    && 'bg-violet-500',
                                                        )} />

                                                        {/* Icon */}
                                                        <span className={cn(
                                                            'shrink-0',
                                                            EVENT_ICON_COLOR[ev.type],
                                                        )}>
                                                            {eventIcon[ev.type]}
                                                        </span>

                                                        {/* Text */}
                                                        <span className="flex-1 min-w-0">
                                                            <span className="block text-xs sm:text-[13px] font-semibold text-slate-800 truncate leading-tight">
                                                                {ev.title}
                                                            </span>
                                                            {ev.meta?.subject ? (
                                                                <span className="block text-xs text-slate-500 truncate mt-0.5">
                                                                    {String(ev.meta.subject)}
                                                                </span>
                                                            ) : null}
                                                        </span>

                                                        {/* Right meta */}
                                                        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 w-full sm:w-auto justify-end pl-5 sm:pl-0">
                                                            {ev.time && (
                                                                <span className="text-xs font-medium text-slate-500 flex items-center gap-0.5">
                                                                    <Clock size={12} className="shrink-0" />
                                                                    {formatTime(ev.time)}
                                                                </span>
                                                            )}
                                                            <span className={cn(
                                                                'text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full',
                                                                ev.type === 'exam_start'    && 'bg-blue-50 text-blue-600',
                                                                ev.type === 'exam_deadline' && 'bg-rose-50 text-rose-600',
                                                                ev.type === 'conference'    && 'bg-violet-50 text-violet-600',
                                                            )}>
                                                                {EVENT_LABEL[ev.type]}
                                                            </span>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
            </div> {/* end flex-1 overflow-auto */}

            {/* ── Day Detail Sheet ───────────────────────────────────── */}
            <Sheet open={!!selectedDate} onOpenChange={open => { if (!open) setSelectedDate(null); }}>
                <SheetContent className="w-full sm:max-w-100 bg-white border-l border-slate-200 p-0 flex flex-col shadow-2xl">
                    <SheetHeader className="px-5 pt-5 pb-4 border-b border-slate-100 shrink-0">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                {selectedDate && (() => {
                                    const d = new Date(selectedDate + 'T00:00:00');
                                    return (
                                        <>
                                            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500 mb-0.5">
                                                {d.toLocaleDateString('en-US', { weekday: 'long' })}
                                            </p>
                                            <SheetTitle className="text-xl font-semibold text-slate-900 leading-tight">
                                                {d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                            </SheetTitle>
                                        </>
                                    );
                                })()}
                            </div>
                            {selectedEvents.length > 0 && (
                                <span className="mt-1 shrink-0 inline-flex items-center text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                                    {selectedEvents.length} event{selectedEvents.length !== 1 ? 's' : ''}
                                </span>
                            )}
                        </div>
                    </SheetHeader>

                    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
                        {selectedEvents.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
                                    <CalendarDays size={24} className="text-slate-500" strokeWidth={1.5} />
                                </div>
                                <p className="text-sm font-semibold text-slate-500">Nothing scheduled</p>
                                <p className="text-xs text-slate-500 mt-1">This day is clear</p>
                                {canManage && (
                                    <div className="flex items-center gap-2 mt-5">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-xs rounded-lg"
                                            onClick={() => {
                                                if (selectedDate) {
                                                    const [y, mo, d] = selectedDate.split('-').map(Number);
                                                    openNewExam(new Date(y, mo - 1, d));
                                                }
                                            }}
                                        >
                                            <Plus size={12} className="mr-1.5" /> Schedule Exam
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-xs rounded-lg"
                                            onClick={() => {
                                                if (selectedDate) {
                                                    const [y, mo, d] = selectedDate.split('-').map(Number);
                                                    openNewConference(new Date(y, mo - 1, d));
                                                }
                                            }}
                                        >
                                            <Plus size={12} className="mr-1.5" /> Schedule Conference
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            selectedEvents.map(ev => (
                                <EventCard
                                    key={ev.id}
                                    event={ev}
                                    canManage={canManage}
                                    onEditConference={id => {
                                        setSelectedDate(null);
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

                    {canManage && selectedEvents.length > 0 && (
                        <div className="shrink-0 px-4 py-3.5 border-t border-slate-100">
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl border border-dashed border-slate-300 text-xs font-medium text-slate-500 hover:border-primary hover:text-primary hover:bg-primary/4 transition-all"
                                    onClick={() => {
                                        if (selectedDate) {
                                            const [y, mo, d] = selectedDate.split('-').map(Number);
                                            openNewExam(new Date(y, mo - 1, d));
                                            setSelectedDate(null);
                                        }
                                    }}
                                >
                                    <Plus size={12} /> Add Exam
                                </button>
                                <button
                                    type="button"
                                    className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl border border-dashed border-slate-300 text-xs font-medium text-slate-500 hover:border-primary hover:text-primary hover:bg-primary/4 transition-all"
                                    onClick={() => {
                                        if (selectedDate) {
                                            const [y, mo, d] = selectedDate.split('-').map(Number);
                                            openNewConference(new Date(y, mo - 1, d));
                                            setSelectedDate(null);
                                        }
                                    }}
                                >
                                    <Plus size={12} /> Add Conference
                                </button>
                            </div>
                        </div>
                    )}
                </SheetContent>
            </Sheet>

            {/* ── Exam Schedule Dialog ──────────────────────────────────── */}
            <ExamScheduleDialog
                open={!!examDialogDate}
                onOpenChange={(o) => { if (!o) setExamDialogDate(null); }}
                prefillDate={examDialogDate}
                onCreated={() => { void eventsQuery.refetch(); }}
            />

            {/* ── Conference Wizard ────────────────────────────────────── */}
            <Dialog open={wizardOpen} onOpenChange={open => { if (!open) setWizardOpen(false); }}>
                <DialogContent className="sm:max-w-md rounded-xl">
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
                            {wizardErrors.startTime && <p className="text-xs text-rose-500 -mt-2">{wizardErrors.startTime}</p>}
                            <TimeSelect label="End Time" value={wizard.endTime} onChange={v => setWizard(w => ({ ...w, endTime: v }))} />
                            {wizardErrors.endTime && <p className="text-xs text-rose-500 -mt-2">{wizardErrors.endTime}</p>}
                            {wizard.startTime && wizard.endTime && wizard.endTime > wizard.startTime && (
                                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5">
                                    <Clock size={12} className="text-slate-500 shrink-0" />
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
                                    className="h-9 text-sm rounded-lg"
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
                                        className="h-9 text-sm pl-8 rounded-lg"
                                    />
                                </div>
                                {wizardErrors.meetingLink && <p className="text-xs text-rose-500">{wizardErrors.meetingLink}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="conf-recording-link" className="text-xs font-medium text-slate-600">
                                    Recording Link <span className="text-slate-500 font-normal">(optional)</span>
                                </Label>
                                <div className="relative">
                                    <LinkIcon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <Input
                                        id="conf-recording-link"
                                        placeholder="https://drive.google.com/..."
                                        value={wizard.recordingLink}
                                        onChange={e => setWizard(w => ({ ...w, recordingLink: e.target.value }))}
                                        className="h-9 text-sm pl-8 rounded-lg"
                                    />
                                </div>
                                {wizardErrors.recordingLink && <p className="text-xs text-rose-500">{wizardErrors.recordingLink}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="conf-desc" className="text-xs font-medium text-slate-600">
                                    Description <span className="text-slate-500 font-normal">(optional)</span>
                                </Label>
                                <Textarea
                                    id="conf-desc"
                                    placeholder="Brief description of the session..."
                                    rows={3}
                                    value={wizard.description}
                                    onChange={e => setWizard(w => ({ ...w, description: e.target.value }))}
                                    className="text-sm resize-none rounded-lg"
                                />
                            </div>
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-slate-600">Program Track</p>
                                <label className="flex items-center gap-2 cursor-pointer select-none">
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
                                                    'px-2.5 py-1 rounded-full text-xs font-medium border transition-all',
                                                    wizard.programTracks.includes(pt.id)
                                                        ? 'bg-primary text-white border-primary shadow-sm'
                                                        : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50 hover:text-primary',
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
                            {wizardStep === 1 ? 'Cancel' : <><ChevronLeft size={13} className="mr-1" />Back</>}
                        </Button>
                        <Button
                            size="sm"
                            className="text-xs min-w-24 rounded-lg"
                            onClick={handleWizardNext}
                            disabled={wizardSaving}
                        >
                            {wizardSaving
                                ? <Loader2 size={13} className="animate-spin" />
                                : wizardStep < 3
                                    ? <>Continue <ChevronRight size={13} className="ml-1" /></>
                                    : editingConferenceId ? 'Save Changes' : 'Create'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ── Delete Confirm ───────────────────────────────────────── */}
            <Dialog open={!!deleteConferenceId} onOpenChange={open => { if (!open) setDeleteConferenceId(null); }}>
                <DialogContent className="sm:max-w-sm rounded-xl">
                    <DialogHeader>
                        <DialogTitle className="text-sm font-semibold text-slate-900">Delete Conference</DialogTitle>
                        <DialogDescription className="text-sm text-slate-500 leading-relaxed">
                            <span className="font-semibold text-slate-700">{deleteConferenceTitle}</span> will be permanently removed. This cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button variant="outline" size="sm" className="text-xs rounded-lg" onClick={() => setDeleteConferenceId(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" size="sm" className="text-xs rounded-lg" onClick={handleDeleteConference} disabled={deleting}>
                            {deleting ? <Loader2 size={13} className="animate-spin" /> : 'Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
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
                        {eventIcon[event.type]}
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

