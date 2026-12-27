/**
 * Warm the lazy route chunk behind a navigation target. Importing the same
 * module the router calls `lazy()` with lets the browser fetch the JS chunk
 * while the pointer is still travelling to the link, so navigation renders
 * without a Suspense flash.
 */
const routeLoaders: Record<string, () => Promise<unknown>> = {
    '/dashboard': () => import('@/pages/DashboardPage'),
    '/study': () => import('@/pages/StudyHubPage'),
    '/exams': () => import('@/pages/ExamsPage'),
    '/profile': () => import('@/pages/ProfilePage'),
    '/calendar': () => import('@/pages/CalendarPage'),
    '/conferences': () => import('@/pages/VideoConferencePage'),
    '/settings': () => import('@/pages/SettingsPage'),
    '/notifications': () => import('@/pages/NotificationsPage'),
    '/materials': () => import('@/pages/ManageMaterialsPage'),
    '/manage-exams': () => import('@/pages/ManageExamsPage'),
    '/students': () => import('@/pages/StudentManagementPage'),
    '/admin/programs': () => import('@/pages/ProgramsPage'),
    '/admin/campuses': () => import('@/pages/CampusesPage'),
    '/admin/categories': () => import('@/pages/ManageCategoriesPage'),
    '/admin/users': () => import('@/pages/UserManagementPage'),
    '/admin/logs': () => import('@/pages/LogsPage'),
};

const prefetched = new Set<string>();

/** Start loading the chunk for `path` once; unknown or already-warm paths are no-ops. */
export function preloadRoute(path: string): void {
    const normalized = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
    const loader = routeLoaders[normalized];
    if (!loader || prefetched.has(normalized)) return;

    prefetched.add(normalized);
    void loader().catch(() => {
        // A failed prefetch must stay invisible; allow a later hover to retry.
        prefetched.delete(normalized);
    });
}
