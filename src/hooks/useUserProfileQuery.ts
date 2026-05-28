import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { fetchUserProfile, type UserProfile } from "@/lib/api";

export const userProfileQueryKey = (uid: string | undefined) => ["user-profile", uid] as const;

export function useUserProfileQuery() {
  const { user } = useAuth();
  return useQuery({
    queryKey: userProfileQueryKey(user?.uid),
    queryFn: async (): Promise<UserProfile> => {
      const token = await user!.getIdToken();
      return fetchUserProfile(token);
    },
    enabled: !!user,
    staleTime: 30_000,
    refetchOnMount: "always",
  });
}
