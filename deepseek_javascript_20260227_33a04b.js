export default function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse bg-cosmos-light/50 rounded ${className}`}>
      <div className="w-full h-full opacity-0">Loading...</div>
    </div>
  );
}