import { University } from '../types';
import Link from 'next/link';

interface UniversityCardProps {
    university: University;
}

const UniversityCard: React.FC<UniversityCardProps> = ({ university }) => {
    return (
        <div className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-xl font-bold text-gray-900">{university.name}</h3>
                    <p className="text-sm text-gray-500">{university.country}</p>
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
                {university.application_deadline && (
                    <p className="text-sm text-gray-600">
                        <span className="font-semibold">Deadline:</span> {university.application_deadline}
                    </p>
                )}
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
