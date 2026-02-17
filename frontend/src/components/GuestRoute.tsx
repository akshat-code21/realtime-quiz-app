import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface GuestRouteProps {
    children: React.ReactNode;
}

export function GuestRoute({ children }: GuestRouteProps) {
    const { isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) return null;

    if (isAuthenticated) {
        const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';
        return <Navigate to={from} replace />;
    }

    return <>{children}</>;
}
