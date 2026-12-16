// Blue Dot Technology: offers, checkout and seasonal campaigns.
//
// ONE PLACE for commercial facts that change: prices, included hub access,
// payment links, booking links and campaign dates. Prices also appear as
// static text in the HTML so search engines and AI assistants can read them
// without running JavaScript; `node scripts/check-offers.mjs` fails if any
// page's visible price or structured data disagrees with this file.
//
// PAYMENT AND BOOKING LINKS
// Leave a link as '' until the real one exists. A purchase or booking button
// whose link is empty, not https, or still contains "PLACEHOLDER" stays
// disabled and shows the "call or text" fallback instead. Nothing on the page
// can point at a fake or placeholder destination.
//
//   pay.self  Stripe Payment Link for buying a session for yourself.
//             After payment, redirect to: https://bluedotdallas.com/learn/redeem.html?for=self
//   pay.gift  Stripe Payment Link for buying a session as a gift.
//             After payment, redirect to: https://bluedotdallas.com/learn/certificate.html?code={CHECKOUT_SESSION_ID}&offer=<id>
//   book      Booking page (Cal.com, Calendly or similar) for scheduling a paid session.
window.BLUEDOT = {
  offers: {
    'starter-session': {
      name: 'AI Starter Session',
      price: 249,
      term: '90 minutes · one on one',
      hubMonths: 6,
      pay: { self: '', gift: '' },
      book: ''
    },
    'ai-person-at-work': {
      name: 'Be the AI Person at Work',
      price: 795,
      term: 'Four sessions over four weeks · one on one',
      hubMonths: 6,
      pay: { self: '', gift: '' },
      book: ''
    },
    'team-workshop': {
      name: 'Team AI Workshop',
      price: 2500,
      term: 'Half a day · up to 15 people · DFW onsite or remote',
      hubDays: 90,
      pay: { self: '' },
      book: ''
    }
  },

  // Gift certificates: how long the recipient has to book.
  giftValidMonths: 12,

  // Seasonal campaigns. Times are US Central. An element marked
  // data-season="<id>" ships hidden; it is shown only between start and end,
  // and removed from the page after end. Delete the markup itself in the
  // first site update after the end date (see README launch checklist).
  seasons: {
    'christmas-2026': {
      start: '2026-12-16T00:00:00-06:00',
      end: '2026-12-26T00:00:00-06:00'
    }
  }
};

(function () {
  var cfg = window.BLUEDOT;

  function usable(url) {
    return typeof url === 'string' && /^https:\/\/[^\s]+$/.test(url) && url.indexOf('PLACEHOLDER') === -1;
  }

  // Purchase and booking buttons: <a data-buy="offer-id:self|gift|book">.
  // They ship without an href and with aria-disabled="true"; only a usable
  // link turns them on.
  document.querySelectorAll('[data-buy]').forEach(function (el) {
    var parts = el.getAttribute('data-buy').split(':');
    var offer = cfg.offers[parts[0]];
    var url = '';
    if (offer) url = parts[1] === 'book' ? offer.book : (offer.pay || {})[parts[1]];
    var group = el.closest('[data-buy-group]');
    if (usable(url)) {
      el.href = url;
      el.removeAttribute('aria-disabled');
      el.removeAttribute('tabindex');
      if (group) group.classList.add('is-live');
    } else {
      el.removeAttribute('href');
      el.setAttribute('aria-disabled', 'true');
      el.setAttribute('tabindex', '-1');
    }
  });

  // Groups with no live button show their fallback note.
  document.querySelectorAll('[data-buy-group]').forEach(function (g) {
    var note = g.querySelector('.buy__pending');
    if (note) note.hidden = g.classList.contains('is-live');
  });

  // Seasonal content. ?preview-date=YYYY-MM-DD lets you check the campaign
  // on and off before and after its dates without changing the clock.
  var now = new Date();
  var m = /[?&]preview-date=(\d{4}-\d{2}-\d{2})/.exec(location.search);
  if (m) now = new Date(m[1] + 'T12:00:00-06:00');
  document.querySelectorAll('[data-season]').forEach(function (el) {
    var s = cfg.seasons[el.getAttribute('data-season')];
    if (!s) { el.remove(); return; }
    var start = new Date(s.start), end = new Date(s.end);
    if (now >= end) el.remove();
    else if (now >= start) el.hidden = false;
  });
})();
