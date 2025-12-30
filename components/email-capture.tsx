'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { subscribeToGetResponse } from '@/app/actions';

function SubmitButton() {
  const { pending } = useFormStatus();
  
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition-colors disabled:opacity-50"
    >
      {pending ? 'Joining...' : 'Join Waitlist'}
    </button>
  );
}

export function EmailCapture() {
  const [state, formAction] = useActionState(subscribeToGetResponse, null);

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Left side - Content */}
        <div className="flex-1">
          <h2 className="text-xl font-bold text-white">
            Institutional grade data for the retail trader.
          </h2>
          <p className="text-neutral-400 mt-2">
            We are currently in private beta. Join the waitlist to get notified when we go live.
          </p>
        </div>

        {/* Right side - Form */}
        <form action={formAction} className="flex flex-col gap-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              name="email"
              placeholder="Enter your email..."
              required
              className="bg-neutral-950 border border-neutral-800 text-white rounded-lg px-4 py-2 w-full md:w-64 focus:ring-2 focus:ring-blue-600 outline-none"
            />
            <SubmitButton />
          </div>
          
          {/* Feedback message */}
          {state?.message && (
            <p
              className={`text-sm ${
                state.success ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {state.message}
            </p>
          )}
          
          {/* Footer note */}
          <p className="text-xs text-neutral-500 mt-2">
            No spam. Unsubscribe anytime.
          </p>
        </form>
      </div>
    </div>
  );
}

