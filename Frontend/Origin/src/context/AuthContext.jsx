import { createContext, useContext } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => apiFetch("/auth/me"),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const loginMutation = useMutation({
    mutationFn: (credentials) =>
      apiFetch("/auth/login", { method: "POST", body: credentials }),
    onSuccess: (res) => {
      queryClient.setQueryData(["auth", "me"], { user: res.user });
    },
  });

  const registerMutation = useMutation({
    mutationFn: (payload) =>
      apiFetch("/auth/register", { method: "POST", body: payload }),
    onSuccess: (res) => {
      queryClient.setQueryData(["auth", "me"], { user: res.user });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiFetch("/auth/logout", { method: "POST" }),
    onSuccess: () => {
      queryClient.setQueryData(["auth", "me"], null);
      queryClient.removeQueries({ queryKey: ["bookings"] });
      queryClient.removeQueries({ queryKey: ["portal"] });
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: (payload) =>
      apiFetch("/auth/me", { method: "PATCH", body: payload }),
    onSuccess: (res) => {
      queryClient.setQueryData(["auth", "me"], { user: res.user });
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (payload) =>
      apiFetch("/auth/change-password", { method: "POST", body: payload }),
  });

  return (
    <AuthContext.Provider
      value={{
        user: data?.user ?? null,
        isLoading,
        login: loginMutation.mutateAsync,
        register: registerMutation.mutateAsync,
        logout: logoutMutation.mutateAsync,
        updateProfile: updateProfileMutation.mutateAsync,
        changePassword: changePasswordMutation.mutateAsync,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
