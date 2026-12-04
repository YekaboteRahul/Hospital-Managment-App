import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/errors';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
  clearAuthError: () => void;
}

const ADMIN_EMAIL = 'rahulyekabote@gmail.com';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const email = currentUser.email?.toLowerCase() || '';
        const userIsAdmin = email === ADMIN_EMAIL.toLowerCase();

        const userDocRef = doc(db, 'users', currentUser.uid);
        try {
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            const data = userSnap.data() as UserProfile;
            setUserProfile(data);
            setIsAdmin(userIsAdmin || data.role === 'admin');
          } else {
            // First time login - initialize user document
            const newProfile: UserProfile = {
              id: currentUser.uid,
              name: currentUser.displayName || 'Patient',
              email: currentUser.email || '',
              role: userIsAdmin ? 'admin' : 'patient',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            await setDoc(userDocRef, newProfile);
            setUserProfile(newProfile);
            setIsAdmin(userIsAdmin);

            // Also seed admin entry if user matches admin email
            if (userIsAdmin) {
              try {
                await setDoc(doc(db, 'admins', currentUser.uid), {
                  email: currentUser.email,
                  addedAt: new Date().toISOString()
                });
              } catch (adminErr) {
                console.warn('Could not write admin doc directly (rules may prevent without master token):', adminErr);
              }
            }
          }
        } catch (error) {
          console.error('Error fetching/setting user profile:', error);
          // Fallback profile from currentUser
          setUserProfile({
            id: currentUser.uid,
            name: currentUser.displayName || 'Patient',
            email: currentUser.email || '',
            role: userIsAdmin ? 'admin' : 'patient',
            createdAt: new Date().toISOString()
          });
          setIsAdmin(userIsAdmin);
        }
      } else {
        setUserProfile(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      console.error('Google Sign-in failed:', err);
      const message = err instanceof Error ? err.message : 'Authentication failed';
      setAuthError(message);
      throw err;
    }
  };

  const logout = async () => {
    setAuthError(null);
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
      setIsAdmin(false);
    } catch (err: unknown) {
      console.error('Sign-out failed:', err);
      const message = err instanceof Error ? err.message : 'Sign out failed';
      setAuthError(message);
    }
  };

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!user) throw new Error('User not authenticated');
    const userDocRef = doc(db, 'users', user.uid);
    const updatedPayload = {
      ...data,
      updatedAt: new Date().toISOString()
    };

    try {
      await updateDoc(userDocRef, updatedPayload);
      setUserProfile((prev) => (prev ? { ...prev, ...updatedPayload } : null));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const clearAuthError = () => setAuthError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        isAdmin,
        loading,
        authError,
        loginWithGoogle,
        logout,
        updateProfileData,
        clearAuthError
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
