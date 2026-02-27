export default function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'bg-cosmos-light text-white',
    star: 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-black',
    admin: 'bg-purple-600 text-white',
    student: 'bg-blue-600 text-white',
    pending: 'bg-yellow-600/20 text-yellow-400 border border-yellow-600/30',
    approved: 'bg-green-600/20 text-green-400 border border-green-600/30',
    rejected: 'bg-red-600/20 text-red-400 border border-red-600/30'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}