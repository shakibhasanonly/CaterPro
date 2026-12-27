'use client';

import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function CaterProAssistant() {
  const [eventType, setEventType] = useState('Wedding');
  const [guests, setGuests] = useState('');
  const [budget, setBudget] = useState('');
  const [foodPreference, setFoodPreference] = useState('Any');
  const [question, setQuestion] = useState('');

  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setAnswer('');
    setError('');

    const guestCount = Number(guests);
    const totalBudget = Number(budget);

    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      !Number.isFinite(totalBudget) ||
      totalBudget <= 0
    ) {
      setError('Please enter a valid guest count and budget.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/ai/assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventType,
          guests: guestCount,
          budget: totalBudget,
          foodPreference,
          question: question.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to generate recommendations.',
        );
      }

      setAnswer(result.data.answer);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="section-padding bg-[#FFF4E8]">
      <div className="container-shell">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white shadow-sm">
          <div className="bg-[#252525] px-6 py-10 text-center text-white md:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F28C28]/15 text-3xl">
              🤖
            </div>

            <p className="mt-5 text-sm font-bold uppercase tracking-[3px] text-[#F28C28]">
              Smart Event Planning
            </p>

            <h2 className="mt-3 text-3xl font-bold">Meet CaterPro Assistant</h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-300">
              Tell us about your event. Our Gemini-powered AI assistant will
              recommend suitable catering packages from CaterPro.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-6 md:p-10">
            <div>
              <label
                htmlFor="eventType"
                className="mb-2 block text-sm font-semibold text-[#252525]"
              >
                What type of event are you planning?
              </label>

              <select
                id="eventType"
                value={eventType}
                onChange={event => setEventType(event.target.value)}
                className="w-full rounded-lg border border-[#EAEAEA] bg-white px-4 py-3 outline-none focus:border-[#F28C28]"
              >
                <option value="Wedding">Wedding</option>
                <option value="Corporate">Corporate Event</option>
                <option value="Birthday">Birthday Party</option>
                <option value="Outdoor">Outdoor Event</option>
                <option value="Family">Family Gathering</option>
              </select>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="guests"
                  className="mb-2 block text-sm font-semibold text-[#252525]"
                >
                  Number of Guests
                </label>

                <input
                  id="guests"
                  type="number"
                  min="1"
                  max="100000"
                  required
                  value={guests}
                  onChange={event => setGuests(event.target.value)}
                  placeholder="e.g. 150"
                  className="w-full rounded-lg border border-[#EAEAEA] px-4 py-3 outline-none focus:border-[#F28C28]"
                />
              </div>

              <div>
                <label
                  htmlFor="budget"
                  className="mb-2 block text-sm font-semibold text-[#252525]"
                >
                  Your Total Budget (৳)
                </label>

                <input
                  id="budget"
                  type="number"
                  min="1"
                  required
                  value={budget}
                  onChange={event => setBudget(event.target.value)}
                  placeholder="e.g. 50000"
                  className="w-full rounded-lg border border-[#EAEAEA] px-4 py-3 outline-none focus:border-[#F28C28]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="foodPreference"
                className="mb-2 block text-sm font-semibold text-[#252525]"
              >
                Food Preference
              </label>

              <select
                id="foodPreference"
                value={foodPreference}
                onChange={event => setFoodPreference(event.target.value)}
                className="w-full rounded-lg border border-[#EAEAEA] bg-white px-4 py-3 outline-none focus:border-[#F28C28]"
              >
                <option value="Any">Any Preference</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Mixed">Mixed Menu</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="question"
                className="mb-2 block text-sm font-semibold text-[#252525]"
              >
                Additional Question (Optional)
              </label>

              <textarea
                id="question"
                rows={3}
                maxLength={1500}
                value={question}
                onChange={event => setQuestion(event.target.value)}
                placeholder="Ask about packages, menu combinations, booking or payment..."
                className="w-full resize-y rounded-lg border border-[#EAEAEA] px-4 py-3 outline-none focus:border-[#F28C28]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#F28C28] px-6 py-3.5 font-semibold text-white transition hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? 'Generating Recommendations...'
                : 'Get Catering Recommendations →'}
            </button>

            <p className="text-center text-xs text-[#737373]">
              Recommendations are generated using actual active CaterPro
              packages. Final booking and availability require confirmation.
            </p>
          </form>

          {loading && (
            <div
              className="border-t border-[#EAEAEA] p-6 text-center"
              role="status"
            >
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#F28C28]/20 border-t-[#F28C28]" />
              <p className="text-sm font-medium text-[#737373]">
                CaterPro AI is preparing your recommendations...
              </p>
            </div>
          )}

          {answer && (
            <div className="border-t border-[#EAEAEA] bg-[#FAFCFE] p-6 md:p-10">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4E8] text-2xl">
                  🤖
                </span>

                <div>
                  <h3 className="font-bold text-[#252525]">
                    Your AI Recommendations
                  </h3>
                  <p className="text-xs text-[#737373]">Powered by Gemini</p>
                </div>
              </div>

              <div className="whitespace-pre-wrap break-words text-sm leading-8 text-[#444444]">
                {answer}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
