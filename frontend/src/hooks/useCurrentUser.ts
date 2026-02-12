import { useQuery } from "@tanstack/react-query";
import { getCurrentUser, type CurrentUser } from "../api/admin";

export function useCurrentUser(token: string | null) {
    return useQuery<CurrentUser>({
        queryKey: ["currentUser", token],
        queryFn: () => getCurrentUser(token!),
        enabled: !!token,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
}
