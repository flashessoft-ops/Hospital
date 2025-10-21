import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/services/supabase';
import { authService } from '@/services/auth';
import { UserProfile } from '@/services/types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (data: any) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<{ error: any }>;
  isAdmin: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🔐 AuthProvider: Initializing authentication...');
    
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('🔐 Initial session check:', session ? 'Found' : 'None');
      
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔐 Auth state changed:', event, session ? 'User logged in' : 'User logged out');
      
      setUser(session?.user ?? null);
      
      if (session?.user) {
        await loadUserProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      console.log('🔐 AuthProvider: Cleaning up auth listener');
      subscription.unsubscribe();
    };
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      console.log('👤 Loading user profile for:', userId);
      setLoading(true);
      
      const userProfile = await authService.getUserProfile(userId);
      
      if (userProfile) {
        console.log('✅ User profile loaded:', userProfile.role);
        setProfile(userProfile);
      } else {
        console.log('ℹ️ No user profile found');
        setProfile(null);
      }
    } catch (error) {
      console.error('❌ Error loading user profile:', error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log('🔐 Attempting sign in for:', email);
    const { error } = await authService.signIn(email, password);
    return { error };
  };

  const signUp = async (data: any) => {
    console.log('🔐 Attempting sign up for:', data.email);
    const { error } = await authService.signUp(data);
    return { error };
  };

  const signOut = async () => {
    console.log('🔐 Attempting sign out');
    await authService.signOut();
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) {
      console.error('❌ No user logged in for profile update');
      return { error: 'No user logged in' };
    }

    console.log('👤 Updating profile for user:', user.id);
    const { data, error } = await authService.updateUserProfile(user.id, updates);
    if (!error && data) {
      setProfile(data);
    }
    return { error };
  };

  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      updateProfile,
      isAdmin
    }}>
      {children}
    </AuthContext.Provider>
  );
}