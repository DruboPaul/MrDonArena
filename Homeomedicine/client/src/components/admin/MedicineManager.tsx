'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Search, Pill, Loader2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

interface Medicine {
    id: string;
    name: string;
    nameBangla: string | null;
    description: string | null;
    isActive: boolean;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    pages: number;
}

export default function MedicineManager() {
    const [medicines, setMedicines] = useState<Medicine[]>([]);
    const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 50, total: 0, pages: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeLetter, setActiveLetter] = useState('');

    // Add form state
    const [showAddForm, setShowAddForm] = useState(false);
    const [newMedicine, setNewMedicine] = useState({ name: '', description: '' });
    const [isAdding, setIsAdding] = useState(false);

    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

    useEffect(() => {
        fetchMedicines();
    }, [activeLetter, pagination.page]);

    const fetchMedicines = async () => {
        setIsLoading(true);
        try {
            const params: any = { page: pagination.page, limit: 50 };
            if (activeLetter) params.letter = activeLetter;
            if (searchQuery) params.search = searchQuery;

            const { data } = await api.get('/medicines', { params });
            setMedicines(data.medicines);
            setPagination(data.pagination);
        } catch (error) {
            toast.error('Failed to load medicines');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = () => {
        setActiveLetter('');
        setPagination(prev => ({ ...prev, page: 1 }));
        fetchMedicines();
    };

    const handleLetterFilter = (letter: string) => {
        setSearchQuery('');
        setActiveLetter(letter === activeLetter ? '' : letter);
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const handleAddMedicine = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMedicine.name.trim()) {
            toast.error('Medicine name is required');
            return;
        }
        setIsAdding(true);
        try {
            await api.post('/medicines', newMedicine);
            toast.success(`"${newMedicine.name}" added successfully!`);
            setNewMedicine({ name: '', description: '' });
            setShowAddForm(false);
            fetchMedicines();
        } catch (error: any) {
            const msg = error.response?.data?.error || 'Failed to add medicine';
            toast.error(msg);
        } finally {
            setIsAdding(false);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
        try {
            await api.delete(`/medicines/${id}`);
            toast.success(`"${name}" deleted`);
            fetchMedicines();
        } catch (error) {
            toast.error('Failed to delete medicine');
        }
    };

    return (
        <div className="bg-white rounded-[40px] shadow-sm overflow-hidden border-4 border-blue-100">
            {/* Header */}
            <div className="p-8 border-b-4 border-blue-50 bg-blue-50/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-2xl font-black text-blue-900 tracking-tight flex items-center gap-3">
                        <Pill className="text-blue-500" size={24} />
                        Medicine Directory
                    </h2>
                    <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mt-1 ml-9">
                        {pagination.total} medicines registered
                    </p>
                </div>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                >
                    <Plus size={20} />
                    Add Medicine
                </button>
            </div>

            {/* Add Medicine Form (Slide-down) */}
            {showAddForm && (
                <div className="border-b-4 border-blue-50 bg-blue-50/30 p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-black text-blue-900">New Medicine</h3>
                        <button onClick={() => setShowAddForm(false)} className="p-2 hover:bg-blue-100 rounded-lg transition-colors">
                            <X size={20} className="text-blue-400" />
                        </button>
                    </div>
                    <form onSubmit={handleAddMedicine} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
                                Medicine Name (English) *
                            </label>
                            <input
                                type="text"
                                value={newMedicine.name}
                                onChange={(e) => setNewMedicine({ ...newMedicine, name: e.target.value })}
                                placeholder="e.g. Arnica Montana"
                                className="w-full px-4 py-3 rounded-xl border-2 border-blue-200 focus:border-blue-500 focus:outline-none font-medium text-gray-800 placeholder:text-gray-300"
                                required
                            />
                        </div>
                        <div className="flex items-end gap-3">
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
                                    Description
                                </label>
                                <input
                                    type="text"
                                    value={newMedicine.description}
                                    onChange={(e) => setNewMedicine({ ...newMedicine, description: e.target.value })}
                                    placeholder="Optional"
                                    className="w-full px-4 py-3 rounded-xl border-2 border-blue-200 focus:border-blue-500 focus:outline-none font-medium text-gray-800 placeholder:text-gray-300"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isAdding}
                                className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
                            >
                                {isAdding ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
                                Add
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Search + Letter Filter */}
            <div className="p-6 border-b-2 border-blue-50 space-y-4">
                {/* Search Bar */}
                <div className="flex gap-3">
                    <div className="flex-1 relative">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            placeholder="Search medicines..."
                            className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none font-medium text-gray-800 placeholder:text-gray-300"
                        />
                    </div>
                    <button
                        onClick={handleSearch}
                        className="bg-blue-600 text-white px-5 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all"
                    >
                        Search
                    </button>
                </div>

                {/* Alphabet Filter */}
                <div className="flex flex-wrap gap-1">
                    {alphabet.map(letter => (
                        <button
                            key={letter}
                            onClick={() => handleLetterFilter(letter)}
                            className={`w-9 h-9 rounded-lg text-xs font-black transition-all ${activeLetter === letter
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-500 hover:bg-blue-100 hover:text-blue-600'
                                }`}
                        >
                            {letter}
                        </button>
                    ))}
                    {activeLetter && (
                        <button
                            onClick={() => handleLetterFilter('')}
                            className="px-3 h-9 rounded-lg text-xs font-bold bg-red-100 text-red-600 hover:bg-red-200 transition-all"
                        >
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {/* Medicine List */}
            <div className="p-6">
                {isLoading ? (
                    <div className="py-16 text-center text-blue-400 font-bold">
                        <Loader2 className="animate-spin mx-auto mb-3" size={28} />
                        Loading Medicines...
                    </div>
                ) : medicines.length === 0 ? (
                    <div className="py-16 text-center text-gray-400 font-bold">
                        <Pill className="mx-auto mb-3 text-gray-300" size={36} />
                        <p>No medicines found</p>
                        <p className="text-sm font-medium mt-2">Click "Add Medicine" to add one</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                        {medicines.map((med, idx) => (
                            <div key={med.id} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-blue-50/50 transition-colors group">
                                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-black text-xs flex-shrink-0">
                                    {((pagination.page - 1) * pagination.limit) + idx + 1}
                                </div>
                                <p className="font-bold text-gray-900 text-sm truncate flex-1">{med.name}</p>
                                <button
                                    onClick={() => handleDelete(med.id, med.name)}
                                    className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 flex-shrink-0"
                                    title="Delete medicine"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
                <div className="p-6 border-t-2 border-blue-50 flex items-center justify-between">
                    <p className="text-sm font-bold text-gray-400">
                        Page {pagination.page} of {pagination.pages} • {pagination.total} medicines
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                            disabled={pagination.page <= 1}
                            className="p-2 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all disabled:opacity-30"
                        >
                            <ChevronLeft size={18} />
                        </button>
                        <button
                            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                            disabled={pagination.page >= pagination.pages}
                            className="p-2 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all disabled:opacity-30"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
