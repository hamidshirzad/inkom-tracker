import { SubscriptionPlan } from '../types';

/**
 * NOTE: This is a mock Stripe service.
 * In a real-world application, you would never handle secret API keys on the client-side.
 * The correct flow is:
 * 1. Client (this app) requests a checkout session from your backend server.
 * 2. Your backend server uses its Stripe secret key to create a checkout session with the Stripe API.
 * 3. The backend sends the session ID back to the client.
 * 4. The client uses the Stripe.js library to redirect the user to the Stripe-hosted checkout page.
 * 5. After payment, Stripe redirects the user back to your application, and your backend is notified via a webhook to update the user's subscription status.
 *
 * Using secret keys in frontend code is a major security risk. The provided API key has been ignored.
 */

/**
 * Simulates creating a Stripe checkout session and processing a payment.
 * @param planId The ID of the subscription plan to purchase.
 * @returns A promise that resolves when the "payment" is successful.
 */
export const createCheckoutSession = (planId: SubscriptionPlan): Promise<void> => {
  return new Promise((resolve) => {
    console.log(`Simulating payment processing for plan: ${planId}...`);
    // Simulate a network delay of 2 seconds for creating the session and "payment"
    setTimeout(() => {
      console.log(`Payment successful for plan: ${planId}!`);
      resolve();
    }, 2000);
  });
};
