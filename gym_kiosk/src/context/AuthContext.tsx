
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  loginOfficerApi,
  type OfficerLoginPayload,
} from "@/features/auth/api/auth-api";

type SsgOfficer = {
  id: string;
  role: "SSG_OFFICER";
  name: string;
  departmentName: string;
  departmentId: number;
  officerId: number;
} | null;

type AuthContextType = {
  ssgOfficer: SsgOfficer;
  isLoading: boolean;
  login: (payload: OfficerLoginPayload) => Promise<void>;
  logout: () => Promise<void>;
};

const AUTH_TOKEN_KEY = "ssg_officer_access_token";
const AUTH_USER_KEY = "ssg_officer_user";

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [ssgOfficer, setSsgOfficer] = useState<SsgOfficer>(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = useCallback(
    async (payload: OfficerLoginPayload) => {
      setIsLoading(true);

      try {
        const result = await loginOfficerApi(payload);

        const officer: NonNullable<SsgOfficer> = {
          id: result.user.id,
          role: result.user.role,
          name: result.user.name,
          departmentName: result.user.departmentName,
          departmentId: result.user.departmentId,
          officerId: result.user.officerId,
        };

        await AsyncStorage.multiSet([
          [AUTH_TOKEN_KEY, result.accessToken],
          [AUTH_USER_KEY, JSON.stringify(officer)],
        ]);

        setSsgOfficer(officer);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await AsyncStorage.multiRemove([
        AUTH_TOKEN_KEY,
        AUTH_USER_KEY,
      ]);
    } finally {
      setSsgOfficer(null);
    }
  }, []);

  /*
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const [[, token], [, user]] =
          await AsyncStorage.multiGet([
            AUTH_TOKEN_KEY,
            AUTH_USER_KEY,
          ]);

        if (!token || !user) {
          await AsyncStorage.multiRemove([
            AUTH_TOKEN_KEY,
            AUTH_USER_KEY,
          ]);
          return;
        }

        const officer = JSON.parse(user) as NonNullable<SsgOfficer>;

        if (officer.role !== "SSG_OFFICER") {
          await AsyncStorage.multiRemove([
            AUTH_TOKEN_KEY,
            AUTH_USER_KEY,
          ]);
          return;
        }

        setSsgOfficer(officer);
      } catch {
        await AsyncStorage.multiRemove([
          AUTH_TOKEN_KEY,
          AUTH_USER_KEY,
        ]);
        setSsgOfficer(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);
*/
  
  return (
    <AuthContext.Provider
      value={{
        ssgOfficer,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
