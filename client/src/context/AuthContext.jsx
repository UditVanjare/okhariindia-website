import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchCurrentUser, loginUser, googleAuthUser, registerUser, logoutUser, addAddress as apiAddAddress, deleteAddress as apiDeleteAddress } from '../api/auth.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const reloadUser = async () => {
    try {
      const res = await fetchCurrentUser();
      if (res?.success && res.data) {
        setUser(res.data);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reloadUser();
  }, []);

  const login = async (credentials) => {
    const res = await loginUser(credentials);
    if (res?.success && res.data) {
      setUser(res.data);
    }
    return res;
  };

  const loginWithGoogle = async (payload) => {
    const res = await googleAuthUser(payload);
    if (res?.success && res.data) {
      setUser(res.data);
    }
    return res;
  };

  const register = async (userData) => {
    const res = await registerUser(userData);
    if (res?.success && res.data) {
      setUser(res.data);
    }
    return res;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  };

  const addAddress = async (address) => {
    const res = await apiAddAddress(address);
    if (res?.success && res.data && user) {
      setUser({ ...user, addresses: res.data });
    }
    return res;
  };

  const deleteAddress = async (addressId) => {
    const res = await apiDeleteAddress(addressId);
    if (res?.success && res.data && user) {
      setUser({ ...user, addresses: res.data });
    }
    return res;
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        loginWithGoogle,
        register,
        logout,
        reloadUser,
        addAddress,
        deleteAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

