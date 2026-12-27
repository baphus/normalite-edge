const RouteFallback: React.FC = () => (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading page">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-primary" />
    </div>
);

export default RouteFallback;
