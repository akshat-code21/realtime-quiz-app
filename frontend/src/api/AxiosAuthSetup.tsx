import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import { setTokenGetter } from "./apiClient";

export function AxiosAuthSetup() {
    const { getToken } = useAuth();

    useEffect(() => {
        setTokenGetter(getToken);
    }, [getToken]);

    return null;
}
