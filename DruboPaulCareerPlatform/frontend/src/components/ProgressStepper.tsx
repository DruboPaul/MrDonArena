import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';

interface ProgressStepperProps {
    currentStatus: string;
    jobType: string;
}

const GOVT_STAGES = ['Applied', 'Preliminary', 'Written', 'Viva', 'Recommended'];
const PRIVATE_STAGES = ['Applied', 'Interview', 'Offered', 'Rejected'];
const PHD_STAGES = ['Drafting', 'Submitted', 'Under Review', 'Revision', 'Accepted'];
const UNDERGRAD_STAGES = ['Upcoming', 'Prep', 'Revision', 'Done', 'Retake'];
const MASTERS_STAGES = ['Proposal', 'Drafting', 'Defense', 'Internship Applied'];
const POSTDOC_STAGES = ['Proposal', 'Under Review', 'Interview', 'Awarded'];

export default function ProgressStepper({ currentStatus, jobType }: ProgressStepperProps) {
    const stages = jobType === 'Govt' ? GOVT_STAGES :
        jobType === 'PhD' ? PHD_STAGES :
            jobType === 'Undergrad' ? UNDERGRAD_STAGES :
                jobType === 'Masters' ? MASTERS_STAGES :
                    jobType === 'PostDoc' ? POSTDOC_STAGES :
                        PRIVATE_STAGES;
    const currentIndex = stages.indexOf(currentStatus);

    // If status is not in the list (e.g. "Not Started" or "Rejected"), handled separately
    if (currentStatus === 'Rejected') {
        return (
            <div className="flex items-center gap-2 px-1 mb-6">
                <div className="w-full h-1 bg-red-500/20 rounded-full relative overflow-hidden">
                    <div className="absolute inset-0 bg-red-500 w-full animate-pulse" />
                </div>
                <span className="text-[10px] font-bold text-red-400 uppercase tracking-tighter shrink-0">Rejected</span>
            </div>
        );
    }

    return (
        <div className="mb-8 px-1">
            <div className="flex justify-between items-center relative">
                {/* Background Line */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-zinc-800 rounded-full" />

                {/* Progress Line */}
                <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-[var(--primary)] transition-all duration-1000 ease-out rounded-full"
                    style={{
                        width: currentIndex === -1 ? '0%' : `${(currentIndex / (stages.length - 1)) * 100}%`
                    }}
                />

                {/* Dots */}
                {stages.map((stage, index) => {
                    const isCompleted = index < currentIndex;
                    const isCurrent = index === currentIndex;
                    const isFuture = index > currentIndex;

                    return (
                        <div key={stage} className="relative z-10 flex flex-col items-center group">
                            <div className={`w-3 h-3 rounded-full transition-all duration-500 border-2 ${isCompleted ? 'bg-[var(--primary)] border-[var(--primary)] scale-110' :
                                isCurrent ? 'bg-[var(--background)] border-[var(--primary)] scale-125 shadow-[0_0_10px_var(--primary)]' :
                                    'bg-[var(--background)] border-[var(--border)]'
                                }`}>
                                {isCurrent && (
                                    <div className="absolute inset-0 rounded-full bg-[var(--primary)] animate-ping opacity-20" />
                                )}
                            </div>

                            {/* Label */}
                            <span className={`absolute -bottom-5 text-[8px] font-bold uppercase tracking-tighter whitespace-nowrap transition-colors ${isCurrent ? 'text-[var(--primary)]' :
                                isCompleted ? 'text-[var(--text-secondary)]' : 'text-[var(--text-secondary)] opacity-50'
                                }`}>
                                {stage}
                            </span>

                            {/* Tooltip */}
                            <div className="absolute -top-8 bg-[var(--card)] text-[var(--foreground)] text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-[var(--border)]">
                                {stage}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
