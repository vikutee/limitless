/* ==========================================================================
   LIMITLESS MINDSET: LAUNCH SETTINGS
   This is the only file you need to edit. Fill in the blanks, save, redeploy.
   Anything left as "" falls back to "email me to order", so the site never
   shows a broken button.
   ========================================================================== */
window.LM = {

  // 1. Your Payhip store address (Payhip > Store). For example
  //    "https://payhip.com/LimitlessMindset", or "https://my.ourlimitlessmindset.com"
  //    once you have connected your own domain to Payhip.
  store: "",

  // 2. Payhip product codes: the letters at the end of each product's link.
  //    payhip.com/b/AbC12  ->  "AbC12"
  products: {
    challenge: "",   // Become Her: the 3-day challenge (free)
    book: "",        // Limitless Mindset: the book
    course: ""       // The Quantum Shift Course
  },

  // 3. Where "Log in" goes. Open your Payhip store, click the person icon,
  //    and paste that page's address here. Leave "" to use the store address.
  login: "",

  // 4. 1:1 application form (Tally, Google Forms, Typeform...).
  //    Leave "" and people apply by email instead.
  apply: "",

  // 5. Contact details shown on every page. UK law requires a postal
  //    address for anyone selling online (a virtual office address is fine).
  email: "hello.limitlessmindset@gmail.com",
  owner: "Viktorija Jukneviciute",
  address: "",

  // 6. Prices shown on the site. Keep them identical to your Payhip settings.
  //    Instalments must add up to the full price (interest-free).
  prices: {
    book: "£28",
    course: "£369",
    coursePlan: "3 monthly payments of £123",
    mentorship: "£1,200"
  },

  // 7. Checkout style.
  //    false: buyers go to Payhip's own checkout page (always works).
  //    true:  checkout opens as a pop-up on this site using Payhip's embed
  //           script. Make one test purchase before relying on it.
  overlay: false
};
