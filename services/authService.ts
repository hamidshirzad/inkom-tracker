import { User, SubscriptionPlan } from '../types';

const MOCK_USER_KEY = 'fin_track_mock_user';

// --- MOCK AUTHENTICATION SERVICE ---

/**
 * Simulates signing in with a Google account.
 * In a real app, this would use Firebase Auth or Google OAuth.
 */
export const signInWithGoogle = (): Promise<User> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const savedPlan = localStorage.getItem('subscription_mock_user_12345') as SubscriptionPlan | null;
      
      const user: User = {
        uid: 'mock_user_12345',
        displayName: 'Demo User',
        email: 'demo.user@example.com',
        photoURL: 'https://i.pravatar.cc/150?u=demo.user@example.com',
        subscriptionPlan: savedPlan || 'free',
      };
      // Persist user session in sessionStorage
      sessionStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
      resolve(user);
    }, 1000); // Simulate network delay
  });
};

/**
 * Simulates signing out.
 */
export const signOut = (): Promise<void> => {
  return new Promise((resolve) => {
    sessionStorage.removeItem(MOCK_USER_KEY);
    resolve();
  });
};

/**
 * Simulates an auth state listener.
 * In a real app, this would be a real-time listener from the auth provider.
 */
export const onAuthStateChanged = (callback: (user: User | null) => void): (() => void) => {
  const userJson = sessionStorage.getItem(MOCK_USER_KEY);
  let user = userJson ? (JSON.parse(userJson) as User) : null;
  
  if (user) {
      const savedPlan = localStorage.getItem(`subscription_${user.uid}`) as SubscriptionPlan | null;
      user.subscriptionPlan = savedPlan || 'free';
  }

  callback(user);

  // This is a mock, so it only runs once. A real implementation
  // would listen for changes. We return a dummy unsubscribe function.
  return () => {};
};
