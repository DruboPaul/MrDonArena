import { University } from '../types';
import Link from 'next/link';
import QuickReminderSettings from './QuickReminderSettings';
import { Bell } from 'lucide-react';
import { UniversityService } from '../services/universityService';

interface UniversityCardProps {
    university: University;
    onUpdate: () => void;
}

const UniversityCard: React.FC<UniversityCardProps> = ({ university, onUpdate }) => {
    return (
        <div className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-xl font-bold text-gray-900">{university.name}</h3>
                    <p className="text-sm text-[var(--text-secondary)]">{university.country}</p>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${university.status === 'Not Started' ? 'bg-gray-100 text-gray-800' :
                    university.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                        university.status === 'Submitted' ? 'bg-green-100 text-green-800' :
                            'bg-red-100 text-red-800'
                    }`}>
                    {university.status}
                </span>
            </div>

            <div className="mt-4 space-y-2">
                {university.ranking && (
                    <p className="text-sm text-gray-600">
                        <span className="font-semibold">Ranking:</span> {university.ranking}
                    </p>
                )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2 mb-3">
                    <Bell className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Follow-up Reminder</span>
                </div>
                <QuickReminderSettings
                    enabled={university.reminders_enabled !== false}
                    days={university.reminder_days || null}
                    onToggle={async (val) => {
                        await UniversityService.update(university.id, { reminders_enabled: val });
                        onUpdate();
                    }}
                    onDaysChange={async (val) => {
                        await UniversityService.update(university.id, { reminder_days: val || undefined });
                        onUpdate();
                    }}
                    label="Uni Alert"
                />
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                {university.website && (
                    <a
                        href={university.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                    >
                        Visit Website
                    </a>
                )}
                <Link
                    href={`/universities/${university.id}`}
                    className="text-gray-600 hover:text-gray-900 text-sm font-medium"
                >
                    View Details
                </Link>
            </div>
        </div>
    );
};

export default UniversityCard;
