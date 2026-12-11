// BASE SKELETON

export const Skeleton = ({ className = "" }) => {
  return (
    <div
      aria-hidden="true"
      className={`
        animate-pulse rounded-md
        bg-campus-surface
        motion-reduce:animate-none
        ${className}
      `}
    />
  );
};

// POST SKELETON

export const PostSkeleton = () => {
  return (
    <div className="border-b border-campus-border px-4 py-5">
      {/* Community and author */}

      <div className="mb-4 flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />

        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-2 w-20" />
        </div>

        <Skeleton className="size-7 rounded-full" />
      </div>

      {/* Post title */}

      <Skeleton className="mb-3 h-5 w-4/5" />

      {/* Post content */}

      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3 w-2/3" />
      </div>

      {/* Post actions */}

      <div className="mt-4 flex items-center gap-2">
        <Skeleton className="h-8 w-24 rounded-full" />
        <Skeleton className="h-8 w-16 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
      </div>
    </div>
  );
};

// COMMUNITY SKELETON

export const CommunitySkeleton = () => {
  return (
    <div className="flex items-center gap-3 border-b border-campus-border px-3 py-4">
      <Skeleton className="size-12 shrink-0 rounded-full" />

      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-32 max-w-full" />
        <Skeleton className="h-3 w-20 max-w-full" />
        <Skeleton className="h-3 w-4/5" />
      </div>

      <Skeleton className="h-8 w-16 shrink-0 rounded-full" />
    </div>
  );
};

// SIDEBAR SKELETON

export const SidebarSkeleton = ({ count = 5 }) => {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-9 shrink-0 rounded-full" />

          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3 w-4/5" />
            <Skeleton className="h-2 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
};

// COMMENT SKELETON

export const CommentSkeleton = () => {
  return (
    <div className="flex items-start gap-3 py-4">
      <Skeleton className="size-8 shrink-0 rounded-full" />

      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-2 w-12" />
        </div>

        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />

        <div className="flex gap-3">
          <Skeleton className="h-3 w-10" />
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
    </div>
  );
};

// TRENDING POST SKELETON

export const TrendingSkeleton = ({ count = 3 }) => {
  return (
    <div className="space-y-5">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex gap-3">
          <Skeleton className="size-7 shrink-0" />

          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-2 w-20" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-2 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
};

// PROFILE SKELETON

export const ProfileSkeleton = () => {
  return (
    <div className="campus-panel p-5">
      <div className="flex items-center gap-4">
        <Skeleton className="size-20 shrink-0 rounded-full" />

        <div className="min-w-0 flex-1 space-y-3">
          <Skeleton className="h-5 w-40 max-w-full" />
          <Skeleton className="h-3 w-28 max-w-full" />
          <Skeleton className="h-3 w-48 max-w-full" />
        </div>
      </div>

      <div className="mt-6 border-t border-campus-border pt-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ADMIN TABLE SKELETON

export const TableSkeleton = ({ rows = 5 }) => {
  return (
    <div className="campus-panel overflow-hidden">
      <div className="grid grid-cols-4 gap-4 border-b border-campus-border p-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-3 w-3/4" />
        ))}
      </div>

      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="grid grid-cols-4 items-center gap-4 border-b border-campus-border p-4 last:border-b-0"
        >
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-6 w-16 max-w-full rounded-full" />
          <Skeleton className="h-7 w-16 max-w-full" />
        </div>
      ))}
    </div>
  );
};

export default Skeleton;
