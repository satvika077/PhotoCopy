import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import Button from '@components/Button';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="space-y-2 mb-8">
        <p className="text-8xl font-black text-slate-200">404</p>
        <h1 className="text-2xl font-bold text-slate-800">Page not found</h1>
        <p className="text-slate-500 text-sm max-w-sm">
          The page you're looking for doesn't exist or may have been moved.
        </p>
      </div>
      <div className="flex gap-3">
        <Button variant="secondary" size="sm" leftIcon={<ArrowLeft size={15} />} onClick={() => navigate(-1)}>
          Go Back
        </Button>
        <Button variant="primary" size="sm" leftIcon={<Home size={15} />} onClick={() => navigate('/')}>
          Home
        </Button>
      </div>
    </div>
  );
}
