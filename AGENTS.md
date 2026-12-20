# Croatia Private Travel

Static HTML, compiled Tailwind, custom CSS and vanilla JavaScript. GSAP, ScrollTrigger, Lenis and Embla Carousel. No build step.

## Pages (15)
- Home, Journal, Contact, Booking
- Private transfers, Transfers from Split, Day trips from Split, Boat tours, Multi-day tours, Dubrovnik to Zagreb
- Terms & conditions, Privacy policy, Payment options, Complaints notice, Company information

## Booking
The homepage passes route, date, passengers and luggage via URL. Trip links pass a `trip` ID. One form adapts in `js/booking.js`.

- Transfers and day trips show pick-up time. Only transfers ask about luggage.
- Boat tours omit pick-up time and vehicle choice.
- Multi-day and tailored trips offer accommodation. Tailored trips require notes.

Define extras in `js/journeys.js`. Itinerary and booking links carry one `extra` parameter per selection. Guests can change extras below Accommodation.

Booking and Contact open email or WhatsApp drafts. Staff confirm requests manually. No online payment.
