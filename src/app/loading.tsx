export default function Loading() {
  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-gray-700 border-t-amber-500 rounded-full animate-spin" />
        <p className="text-accent text-sm animate-pulse">
          Loading The Hotelier…
        </p>
      </div>
    </div>
  );
}
