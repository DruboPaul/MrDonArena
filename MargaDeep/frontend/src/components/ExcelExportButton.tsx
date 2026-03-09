import React from 'react';
import { FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

interface ExcelExportButtonProps {
    applications: any[];
    fileName?: string;
}

const ExcelExportButton: React.FC<ExcelExportButtonProps> = ({ applications, fileName = 'career_tracker_data' }) => {

    const handleExport = () => {
        if (!applications || applications.length === 0) {
            alert("No data to export!");
            return;
        }

        // Flatten data for better Excel structure
        const dataToExport = applications.map(app => ({
            "University Name": app.role || 'N/A',
            "Category": app.category,
            "PhD Topic": app.title,
            "Status": app.status,
            Organization: app.organization || 'N/A',
            Deadline: app.deadline ? new Date(app.deadline).toLocaleDateString() : 'N/A',
            Notes: app.notes || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Applications");

        // Buffer and Save
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });

        saveAs(data, `${fileName}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    };

    return (
        <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold shadow-sm hover:shadow"
            style={{
                backgroundColor: 'var(--card-bg)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-color)'
            }}
            title="Export to Excel"
        >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel</span>
        </button>
    );
};

export default ExcelExportButton;
