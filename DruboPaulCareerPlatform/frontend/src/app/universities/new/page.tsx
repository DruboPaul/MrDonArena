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

    const inputClass = "w-full theme-input rounded-xl py-3 px-4 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all border";
    const inputWithIconClass = "w-full theme-input rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all border";
    const labelClass = "block text-sm font-medium theme-text-secondary mb-2";

    return (
        <div className="min-h-screen theme-bg" style={{ padding: '2rem' }}>
            <div style={{ maxWidth: '768px', margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <button
                        onClick={() => router.back()}
                        style={{
                            padding: '0.5rem',
                            borderRadius: '999px',
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            cursor: 'pointer',
                        }}
                    >
                        <ChevronLeft style={{ width: 24, height: 24, color: 'var(--text-secondary)' }} />
                    </button>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Add New University</h1>
                </div>

                <form onSubmit={handleSubmit} style={{
                    background: 'var(--card-bg)',
                    padding: '2rem',
                    borderRadius: '1.5rem',
                    border: '1px solid var(--border-color)',
                    boxShadow: 'var(--shadow-lg)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.5rem',
                }}>
                    {/* University Name */}
                    <div>
                        <label className={labelClass}>University Name</label>
                        <div style={{ position: 'relative' }}>
                            <GraduationCap style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: 20, height: 20, color: 'var(--text-secondary)' }} />
                            <input
                                type="text"
                                name="name"
                                required
                                placeholder="e.g. University of Melbourne"
                                className={inputWithIconClass}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Country + Ranking */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label className={labelClass}>Country</label>
                            <CountryAutocomplete
                                value={formData.country || ''}
                                onChange={(val: string) => setFormData({ ...formData, country: val })}
                                placeholder="e.g. Australia"
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Ranking</label>
                            <div style={{ position: 'relative' }}>
                                <Award style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: 20, height: 20, color: 'var(--text-secondary)' }} />
                                <input
                                    type="text"
                                    name="ranking"
                                    placeholder="QS Ranking..."
                                    className={inputWithIconClass}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Website */}
                    <div>
                        <label className={labelClass}>Website URL</label>
                        <input
                            type="url"
                            name="website"
                            placeholder="https://..."
                            className={inputClass}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Dates */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label className={labelClass}>Application Deadline</label>
                            <div style={{ position: 'relative' }}>
                                <Calendar style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: 20, height: 20, color: 'var(--text-secondary)' }} />
                                <input
                                    type="date"
                                    name="application_deadline"
                                    className={inputWithIconClass}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div>
                            <label className={labelClass}>Application Date</label>
                            <div style={{ position: 'relative' }}>
                                <Calendar style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: 20, height: 20, color: 'var(--text-secondary)' }} />
                                <input
                                    type="date"
                                    name="application_date"
                                    className={inputWithIconClass}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Status */}
                    <div>
                        <label className={labelClass}>Status</label>
                        <select
                            name="status"
                            className={inputClass}
                            style={{ cursor: 'pointer', appearance: 'none' }}
                            onChange={handleChange}
                        >
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Submitted">Submitted</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                    </div>

                    {/* Notes */}
                    <div>
                        <label className={labelClass}>Notes / Access Details (Credentials, etc.)</label>
                        <textarea
                            name="notes"
                            placeholder="Username: ..., Pass: ..., Application ID: ..."
                            className={inputClass}
                            style={{ minHeight: '120px', resize: 'none' }}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        />
                    </div>

                    {/* Professors */}
                    <div style={{ paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <User style={{ width: 20, height: 20, color: 'var(--primary)' }} />
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Professors</h3>
                            </div>
                            <button
                                type="button"
                                onClick={addProfessor}
                                style={{
                                    fontSize: '0.875rem',
                                    background: 'var(--primary-soft)',
                                    color: 'var(--primary)',
                                    border: '1px solid var(--primary-border)',
                                    padding: '0.375rem 0.75rem',
                                    borderRadius: '0.5rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.375rem',
                                    cursor: 'pointer',
                                }}
                            >
                                <Plus style={{ width: 16, height: 16 }} />
                                Add Professor
                            </button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {professors.map((prof, index) => (
                                <div key={index} style={{ display: 'flex', gap: '0.75rem' }}>
                                    <div style={{ position: 'relative', flex: 1 }}>
                                        <User style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: 'var(--text-secondary)' }} />
                                        <input
                                            placeholder="Professor Name"
                                            className={inputWithIconClass}
                                            style={{ paddingTop: '0.5rem', paddingBottom: '0.5rem' }}
                                            value={prof.name}
                                            onChange={e => updateProfessor(index, 'name', e.target.value)}
                                        />
                                    </div>
                                    <div style={{ position: 'relative', flex: 1 }}>
                                        <Mail style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: 'var(--text-secondary)' }} />
                                        <input
                                            type="email"
                                            placeholder="Email Address"
                                            className={inputWithIconClass}
                                            style={{ paddingTop: '0.5rem', paddingBottom: '0.5rem' }}
                                            value={prof.email}
                                            onChange={e => updateProfessor(index, 'email', e.target.value)}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeProfessor(index)}
                                        style={{ padding: '0.5rem', color: 'var(--text-secondary)', background: 'none', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}
                                    >
                                        <Trash style={{ width: 20, height: 20 }} />
                                    </button>
                                </div>
                            ))}
                            {professors.length === 0 && (
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontStyle: 'italic', margin: 0 }}>Add professors you're interested in or communicating with.</p>
                            )}
                        </div>
                    </div>

                    {/* Custom Fields */}
                    <div style={{ paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Custom Fields</h3>
                            <button
                                type="button"
                                onClick={addCustomField}
                                style={{
                                    fontSize: '0.875rem',
                                    background: 'var(--primary-soft)',
                                    color: 'var(--primary)',
                                    border: '1px solid var(--primary-border)',
                                    padding: '0.375rem 0.75rem',
                                    borderRadius: '0.5rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.375rem',
                                    cursor: 'pointer',
                                }}
                            >
                                <Plus style={{ width: 16, height: 16 }} />
                                Add Field
                            </button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {customFields.map((field, index) => (
                                <div key={index} style={{ display: 'flex', gap: '0.75rem' }}>
                                    <input
                                        placeholder="Field Name (e.g. Funding)"
                                        className={inputClass}
                                        style={{ flex: 1, paddingTop: '0.5rem', paddingBottom: '0.5rem' }}
                                        value={field.key}
                                        onChange={e => updateCustomField(index, e.target.value, field.value)}
                                    />
                                    <input
                                        placeholder="Value"
                                        className={inputClass}
                                        style={{ flex: 1, paddingTop: '0.5rem', paddingBottom: '0.5rem' }}
                                        value={field.value}
                                        onChange={e => updateCustomField(index, field.key, e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeCustomField(index)}
                                        style={{ padding: '0.5rem', color: 'var(--text-secondary)', background: 'none', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}
                                    >
                                        <Trash style={{ width: 20, height: 20 }} />
                                    </button>
                                </div>
                            ))}
                            {customFields.length === 0 && (
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontStyle: 'italic', margin: 0 }}>Add custom fields for things like funding, bonds, or specific requirements.</p>
                            )}
                        </div>
                    </div>

                    {/* Buttons */}
                    <div style={{ display: 'flex', gap: '1rem', paddingTop: '1rem' }}>
                        <button
                            type="button"
                            onClick={() => router.back()}
                            style={{
                                flex: 1,
                                padding: '1rem',
                                fontWeight: 700,
                                color: 'var(--text-secondary)',
                                background: 'var(--bg-secondary)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '1rem',
                                cursor: 'pointer',
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            style={{
                                flex: 2,
                                padding: '1rem',
                                fontWeight: 700,
                                color: '#ffffff',
                                background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                                border: 'none',
                                borderRadius: '1rem',
                                cursor: 'pointer',
                                boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)',
                            }}
                        >
                            Create University Application
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
