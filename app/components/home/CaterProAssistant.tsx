'use client';

import { useState } from 'react';

export default function CaterProAssistant() {
  const [eventType, setEventType] = useState('Wedding');
  const [guests, setGuests] = useState('');
  const [budget, setBudget] = useState('');
  const [foodPreference, setFoodPreference] = useState('Any');

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    alert(
      'CaterPro Assistant will be connected to the AI recommendation service soon.',
    );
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
              Tell us about your event, and our AI assistant will help you
              discover catering packages that match your needs.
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

            <button
              type="submit"
              className="w-full rounded-lg bg-[#F28C28] px-6 py-3.5 font-semibold text-white transition hover:bg-[#DB7414]"
            >
              Get Catering Recommendations →
            </button>

            <p className="text-center text-xs text-[#737373]">
              AI-powered package recommendations based on actual CaterPro
              packages will be available soon.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
