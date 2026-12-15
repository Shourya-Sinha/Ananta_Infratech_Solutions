import { useQuery, useMutation } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/apiClient";

/** Public work types + indicative daily wage. No login required. */
export function usePublicWorkTypes() {
  return useQuery({
    queryKey: ["public", "work-types"],
    queryFn: async () => unwrap(api.get("/public/work-types")),
    staleTime: 5 * 60_000,
    retry: 1,
  });
}

/** Super Admin broadcasts meant for everyone (audience ALL). No login required. */
export function usePublicAnnouncements() {
  return useQuery({
    queryKey: ["public", "announcements"],
    queryFn: async () => unwrap(api.get("/public/announcements")),
    staleTime: 60_000,
    retry: 1,
  });
}

/** "Message the Super Admin" from the login / register / welcome screens. */
export function useContactAdmin() {
  return useMutation({
    mutationFn: async (body) => unwrap(api.post("/public/contact", body)),
  });
}
