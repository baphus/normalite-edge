import { useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { MoreHorizontal, Pencil, Trash2, Plus } from 'lucide-react';
import api from '@/lib/axios';
import { queryClient } from '@/lib/queryClient';
import { formatShortDate } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ManageToolbar, type ActiveFilterChip } from '@/components/manage/ManageToolbar';
import { ResourceTable, type ResourceColumn } from '@/components/manage/ResourceTable';

interface Category {
    id: string;
    name: string;
    color?: string | null;
    createdAt: string;
    updatedAt: string;
    _count: { exams: number; decks: number };
}

const EMPTY_CATEGORIES: Category[] = [];

export default function ManageCategoriesPage() {
    const [search, setSearch] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [name, setName] = useState('');
    const [color, setColor] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const categoriesQuery = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const res = await api.get('/categories');
            return (res.data.data || []) as Category[];
        },
        staleTime: 10 * 60_000,
    });
    const categories = categoriesQuery.data ?? EMPTY_CATEGORIES;
    const loading = categoriesQuery.isLoading;

    const filteredCategories = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return categories;
        return categories.filter((cat) => cat.name.toLowerCase().includes(term));
    }, [categories, search]);

    const clearAllFilters = useCallback(() => setSearch(''), []);
    const chips = useMemo<ActiveFilterChip[]>(
        () => search.trim()
            ? [{ id: 'search', label: `Search: ${search.trim()}`, onClear: () => setSearch('') }]
            : [],
        [search],
    );

    const handleCreate = () => {
        setEditingCategory(null);
        setName('');
        setColor(null);
        setDialogOpen(true);
    };

    const handleEdit = (category: Category) => {
        setEditingCategory(category);
        setName(category.name);
        setColor(category.color ?? null);
        setDialogOpen(true);
    };

    const handleSave = async () => {
        const trimmed = name.trim();
        if (!trimmed) {
            toast.error('Category name is required');
            return;
        }
        setSaving(true);
        try {
            if (editingCategory) {
                await api.patch(`/categories/${editingCategory.id}`, { name: trimmed, color });
                toast.success('Category updated');
            } else {
                await api.post('/categories', { name: trimmed, color });
                toast.success('Category created');
            }
            setDialogOpen(false);
            void queryClient.invalidateQueries({ queryKey: ['categories'] });
            void queryClient.invalidateQueries({ queryKey: ['decks'] });
            void queryClient.invalidateQueries({ queryKey: ['exams'] });
        } catch (err: unknown) {
            const message = isAxiosError<{ message?: string }>(err)
                ? err.response?.data?.message
                : undefined;
            toast.error(message || 'Failed to save category');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deletingCategory) return;
        try {
            await api.delete(`/categories/${deletingCategory.id}`);
            toast.success('Category deleted');
            setDeleteDialogOpen(false);
            setDeletingCategory(null);
            void queryClient.invalidateQueries({ queryKey: ['categories'] });
            void queryClient.invalidateQueries({ queryKey: ['decks'] });
            void queryClient.invalidateQueries({ queryKey: ['exams'] });
        } catch (err: unknown) {
            const message = isAxiosError<{ message?: string }>(err)
                ? err.response?.data?.message
                : undefined;
            toast.error(message || 'Failed to delete category');
        }
    };

    const columns = useMemo<ResourceColumn<Category>[]>(
        () => [
            {
                id: 'color',
                header: '',
                className: 'w-10',
                cell: (cat) =>
                    cat.color ? (
                        <span
                            className="inline-block h-4 w-4 rounded-full border border-slate-200"
                            style={{ backgroundColor: cat.color }}
                            title={cat.color}
                        />
                    ) : null,
            },
            {
                id: 'name',
                header: 'Name',
                primary: true,
                sortable: true,
                sortValue: (cat) => cat.name,
                className: 'min-w-[240px]',
                cell: (cat) => (
                    <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{cat.name}</p>
                        <p className="mt-0.5 truncate text-[12px] text-slate-400">
                            Created {formatShortDate(cat.createdAt)}
                        </p>
                    </div>
                ),
            },
            {
                id: 'exams',
                header: 'Exams',
                sortable: true,
                sortValue: (cat) => cat._count.exams,
                className: 'w-[100px] tabular-nums',
                cell: (cat) => cat._count.exams,
            },
            {
                id: 'decks',
                header: 'Decks',
                sortable: true,
                sortValue: (cat) => cat._count.decks,
                className: 'w-[100px] tabular-nums',
                cell: (cat) => cat._count.decks,
            },
        ],
        [],
    );

    const renderRowActions = useCallback(
        (category: Category) => (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 rounded-lg text-slate-400 hover:text-slate-700"
                        aria-label={`Actions for ${category.name}`}
                    >
                        <MoreHorizontal size={15} aria-hidden="true" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44 rounded-lg">
                    <DropdownMenuItem
                        className="cursor-pointer gap-2 py-2 text-[12px] font-semibold"
                        onClick={() => handleEdit(category)}
                    >
                        <Pencil size={13} aria-hidden="true" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="cursor-pointer gap-2 py-2 text-[12px] font-semibold text-red-600 focus:bg-red-50 focus:text-red-600"
                        onClick={() => { setDeletingCategory(category); setDeleteDialogOpen(true); }}
                    >
                        <Trash2 size={13} aria-hidden="true" /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        ),
        [],
    );

    const createAction = (
        <Button
            asChild
            className="h-8 gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-semibold text-white hover:bg-primary/90"
        >
            <button type="button" onClick={handleCreate}>
                <Plus size={13} aria-hidden="true" /> Add Category
            </button>
        </Button>
    );

    const tableState = loading ? 'loading' : 'ready';

    return (
        <div className="flex flex-col gap-3 pb-6 font-lexend">
            <ManageToolbar
                title="Categories"
                description="Create, rename, and delete exam categories used across materials and exams."
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search categories…"
                searchLabel="Search categories"
                activeFilterCount={chips.length}
                chips={chips}
                onClearAll={clearAllFilters}
                createAction={createAction}
            />

            <ResourceTable
                rows={filteredCategories}
                columns={columns}
                getRowId={(cat) => cat.id}
                caption="Exam and material categories"
                state={tableState}
                filtersActive={chips.length > 0}
                onClearFilters={clearAllFilters}
                emptyTitle="No categories yet"
                emptyDescription="Create your first category to get started."
                emptyAction={createAction}
                rowActions={renderRowActions}
                resetKey={search}
            />

            {/* Create / Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) setColor(null); }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingCategory ? 'Edit Category' : 'Create Category'}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label htmlFor="category-name">Category Name</Label>
                            <Input
                                id="category-name"
                                placeholder="Category name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
                                autoFocus
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                                Color
                            </label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={color || '#6366f1'}
                                    onChange={(e) => setColor(e.target.value)}
                                    className="h-8 w-8 cursor-pointer rounded-lg border border-slate-200 p-0.5"
                                />
                                {color && (
                                    <button
                                        type="button"
                                        onClick={() => setColor(null)}
                                        className="text-[12px] text-slate-500 hover:text-slate-700"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={saving}>
                            {saving ? 'Saving...' : 'Save'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <ConfirmDialog
                open={deleteDialogOpen}
                onOpenChange={(open) => { if (!open) setDeleteDialogOpen(false); }}
                title="Delete Category"
                description={
                    deletingCategory
                        ? `Delete "${deletingCategory.name}"?${(deletingCategory._count.exams > 0 || deletingCategory._count.decks > 0) ? ` This category is used by ${deletingCategory._count.exams} exam(s) and ${deletingCategory._count.decks} deck(s). Those items will have their category cleared.` : ''}`
                        : 'Delete this category?'
                }
                confirmLabel="Delete"
                variant="destructive"
                onConfirm={handleDelete}
            />
        </div>
    );
}
