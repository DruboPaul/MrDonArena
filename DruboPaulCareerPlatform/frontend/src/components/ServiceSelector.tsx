"use client";

import React from 'react';
import {
    GraduationCap,
    Briefcase,
    Users,
    Lock,
    ArrowRight,
    Sparkles,
    Globe,
    BookOpen,
    FlaskConical,
    Building2,
    Scroll,
    Database,
    ChevronRight
} from 'lucide-react';

interface ServiceSelectorProps {
    userTier: string;
    onSelectService: (service: 'phd' | 'job' | 'batch') => void;
}

const services = [
    {
        key: 'phd' as const,
        title: 'PhD Tracker',
        subtitle: 'Research & Academia',
        description: 'Track PhD, Masters & PostDoc applications. Explore global offers with AI-powered insights.',
        icon: GraduationCap,
        gradient: 'from-purple-600 to-indigo-700',
        glowColor: 'shadow-purple-500/20',
        borderColor: 'border-purple-500/30',
        hoverBorder: 'hover:border-purple-400/60',
        iconBg: 'bg-purple-500/20',
        iconColor: 'text-purple-400',
        minTier: 'Standard',
        features: [
            { icon: GraduationCap, label: 'PhD Applications' },
            { icon: Scroll, label: 'Masters Tracker' },
            { icon: FlaskConical, label: 'Post-Doc Research' },
            { icon: Globe, label: 'PhD Explorer' },
        ]
    },
    {
        key: 'job' as const,
        title: 'Job Manager',
        subtitle: 'Career & Employment',
        description: 'Manage government & private sector job applications with smart progress tracking.',
        icon: Briefcase,
        gradient: 'from-emerald-600 to-teal-700',
        glowColor: 'shadow-emerald-500/20',
        borderColor: 'border-emerald-500/30',
        hoverBorder: 'hover:border-emerald-400/60',
        iconBg: 'bg-emerald-500/20',
        iconColor: 'text-emerald-400',
        minTier: 'Standard',
        features: [
            { icon: BookOpen, label: 'Undergrad Exams' },
            { icon: Building2, label: 'Govt Jobs' },
            { icon: Briefcase, label: 'Private Sector' },
            { icon: Database, label: 'Full Database' },
        ]
    },
    {
        key: 'batch' as const,
        title: 'Batch Mode',
        subtitle: 'Institutional Management',
        description: 'Manage batches, distribute access keys, and broadcast to student groups.',
        icon: Users,
        gradient: 'from-orange-600 to-amber-700',
        glowColor: 'shadow-orange-500/20',
        borderColor: 'border-orange-500/30',
        hoverBorder: 'hover:border-orange-400/60',
        iconBg: 'bg-orange-500/20',
        iconColor: 'text-orange-400',
        minTier: 'Pro',
        features: [
            { icon: Users, label: 'Batch Admin' },
            { icon: Database, label: 'Key Management' },
            { icon: Globe, label: 'Connect & Sync' },
            { icon: Sparkles, label: 'Broadcast Tools' },
        ]
    }
];

function isTierSufficient(userTier: string, requiredTier: string): boolean {
    const tierOrder = ['Free', 'Standard', 'Pro', 'Elite'];
    return tierOrder.indexOf(userTier) >= tierOrder.indexOf(requiredTier);
}

export default function ServiceSelector({ userTier, onSelectService }: ServiceSelectorProps) {
    return (
        <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-8">
            <div className="max-w-5xl w-full">
                {/* Header */}
                <div className="text-center mb-14">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-6">
                        <Sparkles className="w-3.5 h-3.5" />
                        Choose Your Workspace
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">
                        What would you like to
                        <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"> manage</span>?
                    </h1>
                    <p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto">
                        Select a workspace to get started. You can switch between services anytime.
                    </p>
                </div>

                {/* Service Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {services.map((service) => {
                        const accessible = isTierSufficient(userTier, service.minTier);

                        return (
                            <button
                                key={service.key}
                                onClick={() => accessible && onSelectService(service.key)}
                                disabled={!accessible}
                                className={`relative group text-left rounded-2xl border ${service.borderColor} ${accessible ? service.hoverBorder : 'opacity-60 cursor-not-allowed'}
                                    bg-[#111114] p-6 transition-all duration-300 ${accessible ? `hover:shadow-2xl ${service.glowColor} hover:-translate-y-1` : ''}
                                    overflow-hidden`}
                            >
                                {/* Background gradient glow */}
                                <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-[0.03] ${accessible ? 'group-hover:opacity-[0.08]' : ''} transition-opacity duration-500`} />

                                {/* Lock overlay */}
                                {!accessible && (
                                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-2xl">
                                        <div className="text-center">
                                            <Lock className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-2" />
                                            <p className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest">{service.minTier}+ Required</p>
                                        </div>
                                    </div>
                                )}

                                {/* Content */}
                                <div className="relative z-[5]">
                                    {/* Icon + Badge */}
                                    <div className="flex items-start justify-between mb-5">
                                        <div className={`w-12 h-12 ${service.iconBg} rounded-xl flex items-center justify-center ${accessible ? 'group-hover:scale-110' : ''} transition-transform`}>
                                            <service.icon className={`w-6 h-6 ${service.iconColor}`} />
                                        </div>
                                        {service.minTier !== 'Standard' && (
                                            <span className="px-2.5 py-1 rounded-lg bg-orange-500/10 text-orange-400 text-[10px] font-bold uppercase tracking-widest border border-orange-500/20">
                                                {service.minTier}
                                            </span>
                                        )}
                                    </div>

                                    {/* Title */}
                                    <h3 className="text-xl font-black text-white mb-1">{service.title}</h3>
                                    <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${service.iconColor}`}>
                                        {service.subtitle}
                                    </p>
                                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
                                        {service.description}
                                    </p>

                                    {/* Features */}
                                    <div className="space-y-2 mb-6">
                                        {service.features.map((feat, i) => (
                                            <div key={i} className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
                                                <feat.icon className="w-3.5 h-3.5 text-zinc-600" />
                                                <span>{feat.label}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* CTA */}
                                    {accessible && (
                                        <div className={`flex items-center gap-2 text-sm font-bold ${service.iconColor} opacity-0 group-hover:opacity-100 transition-opacity`}>
                                            <span>Enter Workspace</span>
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Tier Info */}
                <div className="text-center mt-10">
                    <p className="text-zinc-600 text-sm">
                        Current Plan: <span className="font-bold text-[var(--text-secondary)]">{userTier}</span>
                        {userTier === 'Free' && (
                            <span className="ml-3 text-blue-400 font-bold cursor-pointer hover:text-blue-300 transition-colors inline-flex items-center gap-1">
                                Upgrade <ChevronRight className="w-3 h-3" />
                            </span>
                        )}
                    </p>
                </div>
            </div>
        </div>
    );
}
