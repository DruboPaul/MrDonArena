import { Stethoscope, Loader2 } from 'lucide-react';

export default function RootPage() {
  return (
    <div className="min-h-screen bg-offwhite flex flex-col items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
          <Stethoscope size={32} />
        </div>
        <Loader2 size={24} className="text-primary animate-spin" />
      </div>
    </div>
  );
}
