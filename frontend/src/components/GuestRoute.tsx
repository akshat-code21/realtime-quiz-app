import { useAuth } from '@clerk/clerk-react';
import { Navigate, useLocation } from 'react-router-dom';


interface GuestRouteProps {
    children: React.ReactNode;
}

export function GuestRoute({ children }: GuestRouteProps) {
    const { userId, sessionId, getToken, isLoaded, isSignedIn } = useAuth();
    const location = useLocation();

    if (!isLoaded) return null;

    if (isSignedIn) {
        const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';
        return <Navigate to={from} replace />;
    }

    return <>{children}</>;
}
