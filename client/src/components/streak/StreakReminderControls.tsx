import React, { useEffect, useState } from 'react';
import { Bell, BellRing } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useStreakContextOptional } from '@/contexts/StreakContext';
import {
    getPushConfig,
    isPushSupported,
    subscribeToStreakPush,
    unsubscribeFromStreakPush,
    type PushConfig,
} from '@/lib/streakPush';

/**
 * Streak reminder settings shared by the streak sheet and the Settings page.
 * Browser permission is only requested after an explicit click here.
 */
export const StreakReminderControls: React.FC<{ className?: string; showHeading?: boolean }> = ({
    className,
    showHeading = true,
}) => {
    const ctx = useStreakContextOptional();
    const [saving, setSaving] = useState(false);
    const [pushConfig, setPushConfig] = useState<PushConfig | null>(null);
    const [pushBusy, setPushBusy] = useState(false);
    const [localSubscribed, setLocalSubscribed] = useState<boolean | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const supported = isPushSupported();

    useEffect(() => {
        if (!ctx || !supported) return;
        let cancelled = false;
        getPushConfig()
            .then((config) => {
                if (!cancelled) setPushConfig(config);
            })
            .catch(() => {
                if (!cancelled) setPushConfig({ configured: false, publicKey: '' });
            });
        return () => {
            cancelled = true;
        };
    }, [ctx, supported]);

    if (!ctx) return null;

    const subscribed = localSubscribed ?? ctx.hasPushSubscription;

    const handleToggle = async (checked: boolean) => {
        setSaving(true);
        setError(null);
        setMessage(null);
        try {
            await ctx.updateNotificationSettings(checked);
        } catch {
            setError('Could not update streak reminders. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleEnablePush = async () => {
        if (!pushConfig?.publicKey) return;
        setPushBusy(true);
        setError(null);
        setMessage(null);
        try {
            const result = await subscribeToStreakPush(pushConfig.publicKey);
            if (result.ok) {
                setLocalSubscribed(true);
                setMessage('Browser alerts are on.');
                void ctx.refetchStreak();
                return;
            }
            if (result.reason === 'denied') {
                setError('Browser notifications are blocked in your browser settings.');
            } else if (result.reason === 'unsupported') {
                setError('Browser alerts are not supported on this device.');
            } else if (result.reason === 'not-configured') {
                setError('Browser alerts are not available right now.');
            } else {
                setError('Could not turn on browser alerts. Please try again.');
            }
        } catch {
            setError('Could not turn on browser alerts. Please try again.');
        } finally {
            setPushBusy(false);
        }
    };

    const handleDisablePush = async () => {
        setPushBusy(true);
        setError(null);
        setMessage(null);
        try {
            const ok = await unsubscribeFromStreakPush();
            if (ok) {
                setLocalSubscribed(false);
                setMessage('Browser alerts are off.');
                void ctx.refetchStreak();
            } else {
                setError('Could not turn off browser alerts. Please try again.');
            }
        } catch {
            setError('Could not turn off browser alerts. Please try again.');
        } finally {
            setPushBusy(false);
        }
    };

    return (
        <div className={cn('space-y-4', className)}>
            <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-2.5">
                    <Bell size={15} className="mt-0.5 shrink-0 text-slate-500" aria-hidden="true" />
                    <div className="min-w-0">
                        {showHeading && (
                            <p className="text-sm font-semibold text-slate-900">Streak reminders</p>
                        )}
                        <p
                            className={cn(
                                'text-xs leading-relaxed text-slate-500',
                                showHeading && 'mt-0.5',
                            )}
                        >
                            One gentle nudge at 8:00 PM if today isn't done yet, and a warm note the morning
                            after a streak ends.
                        </p>
                    </div>
                </div>
                <Switch
                    checked={ctx.notificationsEnabled}
                    onCheckedChange={(checked) => void handleToggle(checked)}
                    disabled={saving}
                    aria-label="Streak reminders"
                    className="data-[state=checked]:bg-primary shrink-0 mt-1"
                />
            </div>

            {supported && pushConfig?.configured && (
                <div className="flex items-start justify-between gap-4 border-t border-slate-100 pt-4">
                    <div className="flex min-w-0 items-start gap-2.5">
                        <BellRing
                            size={15}
                            className="mt-0.5 shrink-0 text-slate-500"
                            aria-hidden="true"
                        />
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">Browser alerts</p>
                            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                                {subscribed
                                    ? 'Reminders can also arrive as browser notifications on this device.'
                                    : 'Get streak reminders as browser notifications on this device.'}
                            </p>
                        </div>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={pushBusy}
                        onClick={() => void (subscribed ? handleDisablePush() : handleEnablePush())}
                        className="h-8 shrink-0 rounded-lg border-slate-200 px-3 text-xs font-semibold"
                    >
                        {pushBusy ? 'Saving…' : subscribed ? 'Turn off' : 'Enable'}
                    </Button>
                </div>
            )}

            {message && (
                <p role="status" className="text-xs text-emerald-700">
                    {message}
                </p>
            )}
            {error && (
                <p role="alert" className="text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
};

export default StreakReminderControls;
