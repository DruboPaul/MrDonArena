"use client";

import React from 'react';

const shimmerStyle = {
    backgroundColor: 'var(--bg-tertiary)',
    borderRadius: '0.375rem',
};

export function SkeletonCard() {
    return (
        <div className="rounded-2xl p-6 space-y-4 animate-pulse" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
            <div className="flex items-center gap-2">
                <div className="h-5 w-20" style={shimmerStyle} />
                <div className="h-5 w-16" style={shimmerStyle} />
            </div>
            <div className="h-6 w-3/4" style={shimmerStyle} />
            <div className="h-4 w-1/2" style={shimmerStyle} />
            <div className="flex gap-3">
                <div className="h-3 w-16" style={shimmerStyle} />
                <div className="h-3 w-12" style={shimmerStyle} />
                <div className="h-3 w-20" style={shimmerStyle} />
            </div>
            <div className="h-3 w-full" style={shimmerStyle} />
            <div className="h-3 w-2/3" style={shimmerStyle} />
            <div className="flex items-center justify-between pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
                <div className="flex gap-3">
                    <div className="h-3 w-8" style={shimmerStyle} />
                    <div className="h-3 w-8" style={shimmerStyle} />
                </div>
                <div className="flex gap-2">
                    <div className="h-8 w-8 rounded-lg" style={shimmerStyle} />
                    <div className="h-8 w-20 rounded-lg" style={shimmerStyle} />
                </div>
            </div>
        </div>
    );
}

export function SkeletonTableRow() {
    return (
        <div className="grid grid-cols-12 gap-4 px-6 py-4 items-center animate-pulse" style={{ borderBottom: '1px solid var(--border-color)' }}>
            <div className="col-span-3 flex items-center gap-3">
                <div className="w-5 h-5 rounded" style={shimmerStyle} />
                <div className="space-y-1.5 flex-1">
                    <div className="h-4 w-3/4" style={shimmerStyle} />
                    <div className="h-3 w-1/2" style={shimmerStyle} />
                </div>
            </div>
            <div className="col-span-1 h-4 w-16" style={shimmerStyle} />
            <div className="col-span-1 h-4 w-12" style={shimmerStyle} />
            <div className="col-span-1 h-4 w-20" style={shimmerStyle} />
            <div className="col-span-1 h-4 w-16" style={shimmerStyle} />
            <div className="col-span-1 h-4 w-14" style={shimmerStyle} />
            <div className="col-span-1 h-5 w-16 rounded-full" style={shimmerStyle} />
            <div className="col-span-1 h-4 w-8" style={shimmerStyle} />
            <div className="col-span-1 h-4 w-8" style={shimmerStyle} />
            <div className="col-span-1 flex gap-1 justify-end">
                <div className="h-7 w-7 rounded-lg" style={shimmerStyle} />
                <div className="h-7 w-14 rounded-lg" style={shimmerStyle} />
            </div>
        </div>
    );
}

export function SkeletonCardGrid({ count = 6 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonCard key={i} />
            ))}
        </div>
    );
}

export function SkeletonTableBody({ count = 10 }: { count?: number }) {
    return (
        <div>
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonTableRow key={i} />
            ))}
        </div>
    );
}
