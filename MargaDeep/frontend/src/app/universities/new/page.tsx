'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UniversityService } from '../../../services/universityService';
import { UniversityCreate } from '../../../types';
import { Plus, Trash, GraduationCap, Mail, User, Calendar, Globe, Award, ChevronLeft } from 'lucide-react';
import CountryAutocomplete from '../../../components/CountryAutocomplete';

export default function NewUniversityPage() {
    const router = useRouter();
    const [formData, setFormData] = useState<UniversityCreate>({
        name: '',
        country: 'Australia',
        status: 'Not Started',
        ranking: '',
        website: '',
        application_deadline: '',
        application_date: '',
    });
    const [professors, setProfessors] = useState<{ name: string, email: string }[]>([]);
    const [customFields, setCustomFields] = useState<{ key: string, value: string }[]>([]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const addProfessor = () => {
        setProfessors([...professors, { name: '', email: '' }]);
    };

    const updateProfessor = (index: number, field: 'name' | 'email', value: string) => {
        const newProfs = [...professors];
        newProfs[index] = { ...newProfs[index], [field]: value };
        setProfessors(newProfs);
    };

    const removeProfessor = (index: number) => {
        setProfessors(professors.filter((_, i) => i !== index));
    };

    const addCustomField = () => {
        setCustomFields([...customFields, { key: '', value: '' }]);
    };

    const updateCustomField = (index: number, key: string, value: string) => {
        const newFields = [...customFields];
        newFields[index] = { key, value };
        setCustomFields(newFields);
    };

    const removeCustomField = (index: number) => {
        setCustomFields(customFields.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const customData = customFields.reduce((acc, field) => {
                if (field.key) acc[field.key] = field.value;
                return acc;
            }, {} as Record<string, string>);

            await UniversityService.create({
                ...formData,
                professors: professors.filter(p => p.name),
                custom_data: customData
            });
            router.push('/');
        } catch (error) {
            console.error('Failed to create university', error);
        }
    };

    return (
        <div className="min-h-screen bg-[#09090b] text-white p-8">
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
                    >
                        <ChevronLeft className="w-6 h-6 text-zinc-500" />
                    </button>
                    <h1 className="text-3xl font-bold tracking-tight">Add New University</h1>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8 bg-[#18181b] p-8 rounded-3xl border border-[#27272a] shadow-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* University Basics */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-zinc-400 mb-2">University Name</label>
                            <div className="relative">
                                <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    placeholder="e.g. University of Melbourne"
                                    className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-2">Country</label>
                            <CountryAutocomplete
                                value={formData.country || ''}
                                onChange={(val: string) => setFormData({ ...formData, country: val })}
                                placeholder="e.g. Australia"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-2">Ranking</label>
                            <div className="relative">
                                <Award className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                                <input
                                    type="text"
                                    name="ranking"
                                    placeholder="QS Ranking..."
                                    className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-zinc-400 mb-2">Website URL</label>
                            <input
                                type="url"
                                name="website"
                                placeholder="https://..."
                                className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                onChange={handleChange}
                            />
                        </div>

                        {/* Dates */}
                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-2">Application Deadline</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                                <input
                                    type="date"
                                    name="application_deadline"
                                    className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none [color-scheme:dark]"
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-2">Application Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                                <input
                                    type="date"
                                    name="application_date"
                                    className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none [color-scheme:dark]"
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-zinc-400 mb-2">Status</label>
                            <select
                                name="status"
                                className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none appearance-none cursor-pointer"
                                onChange={handleChange}
                            >
                                <option value="Not Started">Not Started</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Submitted">Submitted</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-zinc-400 mb-2">Notes / Access Details (Credentials, etc.)</label>
                            <textarea
                                name="notes"
                                placeholder="Username: ..., Pass: ..., Application ID: ..."
                                className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-4 px-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none min-h-[120px] resize-none"
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Professors Section */}
                    <div className="pt-6 border-t border-[#27272a]">
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-2">
                                <User className="w-5 h-5 text-blue-400" />
                                <h3 className="text-lg font-bold">Professors</h3>
                            </div>
                            <button
                                type="button"
                                onClick={addProfessor}
                                className="text-sm bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
                            >
                                <Plus className="w-4 h-4" />
                                Add Professor
                            </button>
                        </div>
                        <div className="space-y-4">
                            {professors.map((prof, index) => (
                                <div key={index} className="flex gap-3 animate-in fade-in slide-in-from-left-2 transition-all">
                                    <div className="relative flex-1">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                        <input
                                            placeholder="Professor Name"
                                            className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-2 pl-9 pr-4 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                                            value={prof.name}
                                            onChange={e => updateProfessor(index, 'name', e.target.value)}
                                        />
                                    </div>
                                    <div className="relative flex-1">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                        <input
                                            type="email"
                                            placeholder="Email Address"
                                            className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-2 pl-9 pr-4 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                                            value={prof.email}
                                            onChange={e => updateProfessor(index, 'email', e.target.value)}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeProfessor(index)}
                                        className="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                    >
                                        <Trash className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                            {professors.length === 0 && (
                                <p className="text-zinc-600 text-sm italic">Add professors you're interested in or communicating with.</p>
                            )}
                        </div>
                    </div>

                    {/* Custom Fields Section */}
                    <div className="pt-6 border-t border-[#27272a]">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold">Custom Fields</h3>
                            <button
                                type="button"
                                onClick={addCustomField}
                                className="text-sm bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
                            >
                                <Plus className="w-4 h-4" />
                                Add Field
                            </button>
                        </div>
                        <div className="space-y-3">
                            {customFields.map((field, index) => (
                                <div key={index} className="flex gap-3">
                                    <input
                                        placeholder="Field Name (e.g. Funding)"
                                        className="flex-1 bg-[#09090b] border border-[#27272a] rounded-xl py-2 px-4 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                                        value={field.key}
                                        onChange={e => updateCustomField(index, e.target.value, field.value)}
                                    />
                                    <input
                                        placeholder="Value"
                                        className="flex-1 bg-[#09090b] border border-[#27272a] rounded-xl py-2 px-4 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                                        value={field.value}
                                        onChange={e => updateCustomField(index, field.key, e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeCustomField(index)}
                                        className="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                    >
                                        <Trash className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                            {customFields.length === 0 && (
                                <p className="text-zinc-600 text-sm italic">Add custom fields for things like funding, bonds, or specific requirements.</p>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="flex-1 px-4 py-4 text-sm font-bold text-zinc-400 bg-[#27272a] border border-[#3f3f46] rounded-2xl hover:bg-zinc-800 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-[2] px-4 py-4 text-sm font-bold text-white bg-blue-600 rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98]"
                        >
                            Create University Application
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
