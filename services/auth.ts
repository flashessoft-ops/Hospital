import { supabase } from './supabase';
import { RegisterData, UserProfile } from './types';

export const authService = {
  async signUp(data: RegisterData & { role?: string }) {
    try {
      console.log('🔐 Starting user registration...');
      
      // Sign up user with role in metadata (required for RLS policies)
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            display_name: data.display_name,
            mobile: data.mobile,
            hospital_register_number: data.hospital_register_number,
            role: data.role || 'patient' // Support both admin and patient roles
          }
        }
      });

      if (error) {
        console.error('❌ Registration error:', error);
        throw error;
      }

      console.log('✅ User registered successfully with role:', data.role || 'patient');
      return { data: authData, error: null };
    } catch (error) {
      console.error('❌ Sign up error:', error);
      return { data: null, error };
    }
  },

  async signIn(email: string, password: string) {
    try {
      console.log('🔐 Starting user sign in...');
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ Sign in error:', error);
        throw error;
      }

      console.log('✅ User signed in successfully');
      return { data, error: null };
    } catch (error) {
      console.error('❌ Sign in error:', error);
      return { data: null, error };
    }
  },

  async signOut() {
    try {
      console.log('🔐 Signing out user...');
      
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('❌ Sign out error:', error);
        throw error;
      }

      console.log('✅ User signed out successfully');
      return { error: null };
    } catch (error) {
      console.error('❌ Sign out error:', error);
      return { error };
    }
  },

  async getCurrentUser() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      return user;
    } catch (error) {
      console.error('❌ Get current user error:', error);
      return null;
    }
  },

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      console.log('👤 Loading user profile for ID:', userId);
      
      const { data, error } = await supabase
        .from('user_profiles')
        .select(`
          id,
          email,
          display_name,
          mobile,
          hospital_register_number,
          role,
          language,
          theme,
          email_verified,
          created_at,
          updated_at
        `)
        .eq('id', userId)
        .single();

      if (error) {
        console.error('❌ Error loading user profile:', error);
        
        // If profile doesn't exist, return null instead of throwing error
        if (error.code === 'PGRST116') {
          console.log('ℹ️ User profile not found, returning null');
          return null;
        }
        
        throw error;
      }

      console.log('✅ User profile loaded successfully:', data.role);
      return data;
    } catch (error) {
      console.error('❌ Get user profile error:', error);
      return null;
    }
  },

  async updateUserProfile(userId: string, updates: Partial<UserProfile>) {
    try {
      console.log('👤 Updating user profile for ID:', userId);
      
      const { data, error } = await supabase
        .from('user_profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select(`
          id,
          email,
          display_name,
          mobile,
          hospital_register_number,
          role,
          language,
          theme,
          email_verified,
          created_at,
          updated_at
        `)
        .single();

      if (error) {
        console.error('❌ Error updating user profile:', error);
        throw error;
      }

      console.log('✅ User profile updated successfully');
      return { data, error: null };
    } catch (error) {
      console.error('❌ Update profile error:', error);
      return { data: null, error };
    }
  }
};