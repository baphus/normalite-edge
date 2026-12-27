/**
 * Compatibility entry point; offline study owns the queue and flush logic.
 */
export {
    getSyncStatus,
    manualSync,
    processQueue,
    queueProgress,
    setActiveSyncUser,
    subscribeToSyncStatus,
    type SyncStatus,
} from '@/lib/offlineStudy';
