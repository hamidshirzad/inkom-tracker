import React, { useState } from 'react';
import { User, SubscriptionPlan } from '../types';
import { CheckCircleIcon } from './icons';
import { createCheckoutSession } from '../services/stripeService';

interface SettingsProps {
  user: User;
  onSubscriptionChange: (newPlan: SubscriptionPlan) => void;
  setView: (view: 'dashboard' | 'settings') => void;
}

const plans = [
    {
        name: 'Free',
        id: 'free' as SubscriptionPlan,
        price: 0,
        description: 'For individuals starting to manage their finances.',
        features: [
            'Track income & expenses',
            'View transaction history',
            'Manual categorization',
            'Standard support',
        ],
        cta: 'Your Current Plan',
    },
    {
        name: 'Pro',
        id: 'pro' as SubscriptionPlan,
        price: 19,
        description: 'For savvy users who want deeper insights.',
        features: [
            'All features from Free',
            'Advanced Tax Estimator',
            'Import transactions from CSV',
            'Advanced reporting',
        ],
        cta: 'Upgrade to Pro',
    },
    {
        name: 'Ultra',
        id: 'ultra' as SubscriptionPlan,
        price: 50,
        description: 'For power users who want AI-driven automation.',
        features: [
            'All features from Pro',
            'Scan bills with AI (Gemini)',
            'AI-powered category suggestions (Gemini)',
            'Connect to bank for auto-imports',
        ],
        cta: 'Upgrade to Ultra',
    }
]

export const Settings: React.FC<SettingsProps> = ({ user, onSubscriptionChange, setView }) => {
  const currentPlanId = user.subscriptionPlan;
  const [isProcessing, setIsProcessing] = useState<SubscriptionPlan | null>(null);

  const handlePlanChange = async (newPlan: SubscriptionPlan) => {
    // A downgrade to 'free' or changing to a non-paid plan doesn't require payment.
    const planToChange = plans.find(p => p.id === newPlan);
    if (!planToChange || planToChange.price === 0) {
      onSubscriptionChange(newPlan);
      return;
    }
    
    setIsProcessing(newPlan);
    try {
        await createCheckoutSession(newPlan);
        onSubscriptionChange(newPlan);
    } catch (error) {
        console.error("Payment processing failed:", error);
        alert("There was an error processing your payment. Please try again.");
    } finally {
        setIsProcessing(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-6">
            <button 
                onClick={() => setView('dashboard')}
                className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 mr-2"
                aria-label="Back to dashboard"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
            </button>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Settings</h2>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md dark:shadow-none dark:border dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Manage Subscription</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Choose the plan that's right for you. Payments are securely handled by Stripe.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plans.map((plan) => {
                    const isCurrent = plan.id === currentPlanId;
                    const isProcessingPlan = isProcessing === plan.id;
                    return (
                        <div key={plan.id} className={`rounded-xl p-6 flex flex-col border-2 transition-all ${isCurrent ? 'border-primary scale-105 bg-teal-50/50 dark:bg-teal-900/10' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'}`}>
                            <h4 className="text-lg font-bold text-primary">{plan.name}</h4>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-4 flex-grow">{plan.description}</p>
                            <p className="text-4xl font-extrabold text-gray-900 dark:text-gray-100 mb-2">${plan.price}<span className="text-base font-medium text-gray-500 dark:text-gray-400">/mo</span></p>
                            
                            <ul className="space-y-2 my-6 text-sm flex-grow">
                                {plan.features.map(feature => (
                                    <li key={feature} className="flex items-start">
                                        <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 flex-shrink-0" />
                                        <span className="text-gray-600 dark:text-gray-300">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <button
                                onClick={() => handlePlanChange(plan.id)}
                                disabled={isCurrent || isProcessingPlan}
                                className={`w-full font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 flex items-center justify-center ${isCurrent ? 'bg-primary text-white cursor-default' : 'bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100 hover:bg-primary hover:text-white dark:hover:bg-primary disabled:opacity-75 disabled:cursor-not-allowed'}`}
                            >
                                {isProcessingPlan ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                                        <span>Processing...</span>
                                    </>
                                ) : isCurrent ? 'Current Plan' : (currentPlanId === 'free' || (currentPlanId === 'pro' && plan.id === 'ultra')) ? 'Upgrade' : 'Downgrade'}
                            </button>
                        </div>
                    )
                })}
            </div>
        </div>
    </div>
  );
};
