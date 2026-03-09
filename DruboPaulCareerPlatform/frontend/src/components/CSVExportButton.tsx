"use client";

import React from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { format } from 'date-fns';

interface Application {
    id: number;
    title?: string;
    name?: string;
    category: string;
    status: string;
    deadline?: string;
    organization?: string;
    country?: string;
    url?: string;
    notes?: string;
}

interface CSVExportButtonProps {
    applications: Application[];
}

export default function CSVExportButton({ applications }: CSVExportButtonProps) {

    const downloadCSV = () => {
        // Define headers
        const headers = ["ID", "Category", "Title/Name", "Organization/Country", "Status", "Deadline", "URL", "Notes"];

        // Convert data to CSV rows
        const rows = applications.map(app => [
            app.id,
            app.category,
            `"${(app.title || app.name || '').replace(/"/g, '""')}"`, // Escape quotes
            `"${(app.organization || app.country || '').replace(/"/g, '""')}"`,
            app.status,
            app.deadline ? format(new Date(app.deadline), 'yyyy-MM-dd') : '',
            `"${(app.url || '').replace(/"/g, '""')}"`,
            `"${(app.notes || '').replace(/"/g, '""')}"`
        ]);

        // Combine headers and rows
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        // Create blob and download link
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `career_data_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <button
            onClick={downloadCSV}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold shadow-sm hover:shadow"
            style={{
                backgroundColor: 'var(--card-bg)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-color)'
            }}
            title="Download raw data as CSV"
        >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>CSV</span>
        </button>
    );
}
