import React, { useState } from 'react';
import { User } from '../types';
import { signInWithGoogle } from '../services/authService';
import { GoogleIcon, WalletIcon } from './icons';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      const user = await signInWithGoogle();
      onLoginSuccess(user);
    } catch (err) {
      console.error("Login failed:", err);
      setError("Failed to log in. Please try again.");
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-100 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm mx-auto text-center">
        <div className="flex items-center justify-center mb-6">
          <WalletIcon className="h-12 w-12 text-primary" />
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 ml-3">FinTrack</h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Your smart assistant for managing finances and estimating taxes.
        </p>
        
        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">Welcome!</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Sign in to continue to your dashboard.</p>
          
          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full flex items-center justify-center space-x-3 py-3 px-4 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 disabled:bg-gray-200 transition-colors font-semibold text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            {isLoggingIn ? (
              <>
                <div className="w-5 h-5 border-2 border-gray-500 dark:border-gray-300 border-t-transparent rounded-full animate-spin"></div>
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <GoogleIcon className="w-6 h-6" />
                <span>Sign in with Google</span>
              </>
            )}
          </button>
          
          {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
        </div>

        <p className="text-xs text-gray-400 mt-8">
          © {new Date().getFullYear()} FinTrack. All rights reserved.
        </p>
      </div>
    </div>
  );
};