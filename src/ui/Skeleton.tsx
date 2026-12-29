import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div 
      className={`animate-pulse rounded-md bg-slate-200/80 dark:bg-slate-700/80 ${className}`} 
    />
  );
};

export const NewsCardSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <Skeleton className="aspect-video w-full rounded-xl" />
      <div className="mt-4 flex flex-col gap-2">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-6 w-11/12" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
};

export const GalleryCardSkeleton: React.FC = () => {
  return (
    <div className="overflow-hidden rounded-2xl bg-white p-3 shadow-sm border border-slate-100">
      <Skeleton className="aspect-[4/3] w-full rounded-xl" />
      <div className="mt-3 flex flex-col gap-1.5">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
};

export const TeacherCardSkeleton: React.FC = () => {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 flex flex-col items-center">
      <Skeleton className="h-28 w-28 rounded-full mb-4" />
      <Skeleton className="h-5 w-3/4 mb-2" />
      <Skeleton className="h-4 w-1/2 mb-3" />
      <div className="flex gap-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
    </div>
  );
};

export const TeacherProfileSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-br from-cyan-500/80 to-blue-600/80 p-8 sm:p-12">
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <Skeleton className="w-40 h-40 rounded-full bg-white/30" />
              <div className="space-y-3 w-full max-w-sm">
                <Skeleton className="h-8 w-3/4 bg-white/30" />
                <Skeleton className="h-6 w-32 rounded-full bg-white/30" />
                <Skeleton className="h-4 w-48 bg-white/30" />
              </div>
            </div>
          </div>
          <div className="p-8 space-y-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      </div>
    </div>
  );
};
