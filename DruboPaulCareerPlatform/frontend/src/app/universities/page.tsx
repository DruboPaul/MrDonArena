'use client';

import { useEffect, useState } from 'react';
import { University } from '../../types';
import { UniversityService } from '../../services/universityService';
import UniversityCard from '../../components/UniversityCard';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export default function UniversitiesPage() {
    const [universities, setUniversities] = useState<University[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUniversities = async () => {
            try {
                const data = await UniversityService.getAll();
                setUniversities(data);
            } catch (error) {
                console.error('Failed to fetch universities', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUniversities();
    }, []);

    if (loading) return <div className="p-8 text-center">Loading...</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Universities</h1>
                <Link
                    href="/universities/new"
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Add University
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {universities.map((uni) => (
                    <UniversityCard
                        key={uni.id}
                        university={uni}
                        onUpdate={() => {
                            // Simple refresh
                            UniversityService.getAll().then(setUniversities);
                        }}
                    />
                ))}
            </div>

            {universities.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No universities</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">Get started by creating a new university.</p>
                </div>
            )}
        </div>
    );
}
