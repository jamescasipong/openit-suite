import { useContext, createContext, useState, useCallback } from "react";
import axios from "axios";

// Define types for our auth context
interface AuthContextType {
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
  refreshToken: () => Promise<boolean>;
  loading: boolean;
}

export const createAuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  setIsAuthenticated: () => {},
  refreshToken: async () => false,
  loading: false
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Function to refresh the access token
  const refreshToken = useCallback(async (): Promise<boolean> => {
    setLoading(true);
    try {
      const response = await axios.post("/api/refresh", {}, {
        withCredentials: true, // Include cookies in the request
      });
      
      if (response.status === 200 && response.data.status === "success") {
        setIsAuthenticated(true);
        setLoading(false);
        return true;
      } else {
        setIsAuthenticated(false);
        setLoading(false);
        return false;
      }
    } catch (error) {
      console.error("Token refresh failed:", error);
      setIsAuthenticated(false);
      setLoading(false);
      return false;
    }
  }, []);
    
  return (
    <createAuthContext.Provider value={{
      isAuthenticated, 
      setIsAuthenticated,
      refreshToken,
      loading
    }}>
      {children}
    </createAuthContext.Provider>
  );
}

export const useAuth = () => useContext(createAuthContext);