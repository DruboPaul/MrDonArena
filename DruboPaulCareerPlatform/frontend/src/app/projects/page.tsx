import { Suspense } from 'react';
import { ProjectsBoard } from '@/components/ProjectsBoard';

export default function ProjectsPage() {
    return (
        <Suspense fallback={
            <div className="flex h-screen items-center justify-center bg-[#09090b] text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        }>
            <ProjectsBoard />
        </Suspense>
    );
}
