import { useEffect } from 'react';
import { Link } from 'react-router-dom';

// Privacy policy at /privacy (not a menu section). Linked from the footer and the login pop-up.
// Keep this in step with what the site really collects. Update UPDATED when you change it.
const UPDATED = '2 December 2026';

export default function Privacy() {
  useEffect(() => window.scrollTo(0, 0), []); // opened from the footer: start at the top

  return (
    <section className="view on">
      <div className="wrap">
        <h2>Privacy policy</h2>
        <p className="sub">How PS Car Care looks after the information you give us on this website. Last updated {UPDATED}.</p>

        <div className="ticket policy">
          <h3>Who we are</h3>
          <p>
            PS Car Care is a car care business in Albury, NSW. If you have a question about your information, contact us at{' '}
            <a href="mailto:ps.carcare26@gmail.com">ps.carcare26@gmail.com</a> or <a href="tel:0466471392">0466 471 392</a>.
          </p>

          <h3>What we collect</h3>
          <ul className="ticks">
            <li><span><b>Your account:</b> your name and email address.</span></li>
            <li><span><b>Your password,</b> if you choose one. We only store a scrambled (hashed) version, never the password itself.</span></li>
            <li><span><b>Sign in with Google:</b> Google shares your name, email address, whether that email is verified, and a Google account ID. We don't get your Google password or anything else from your Google account.</span></li>
            <li><span><b>Email login codes:</b> kept only in hashed form and deleted automatically within 10 minutes, or as soon as they are used.</span></li>
            <li><span><b>Your bookings:</b> the service, car size, date and time, the price estimate and the booking's progress. Also your mobile number if you ask for SMS reminders, and any photos of your car you upload.</span></li>
            <li><span><b>Login security:</b> when you last logged in, and failed login attempts, so we can block password guessing.</span></li>
          </ul>

          <h3>Why we collect it</h3>
          <p>
            To create and protect your account, take and manage your bookings, contact you about your car (for example
            when it is ready), quote the right price for the work, and keep the website secure. We don't sell your
            information or use it for advertising.
          </p>

          <h3>Cookies</h3>
          <p>
            We use one cookie to keep you logged in. It can't be read by other websites, and it is removed when you log out
            or it expires. We don't use advertising or tracking cookies. The Google map in the Contact section, Google
            reviews, and Sign in with Google come from Google, and Google may set its own cookies when they load.
          </p>

          <h3>Services we use</h3>
          <p>Your information is stored and processed by these providers on our behalf. Some of them store data outside Australia.</p>
          <ul className="ticks">
            <li><span><b>MongoDB Atlas:</b> our database (accounts and bookings).</span></li>
            <li><span><b>Render:</b> runs the server behind this website.</span></li>
            <li><span><b>Vercel:</b> hosts the website pages.</span></li>
            <li><span><b>Cloudinary:</b> stores the before and after photos in our gallery.</span></li>
            <li><span><b>Brevo:</b> sends our emails, such as login codes.</span></li>
            <li><span><b>Google:</b> Sign in with Google, the map, and our Google reviews.</span></li>
          </ul>

          <h3>How long we keep it</h3>
          <p>
            We keep your account until you ask us to delete it. We keep bookings, and the photos attached to them, as
            long as we need them to look after your car and keep our business records. Login codes are deleted within 10 minutes.
          </p>

          <h3>Your choices and rights</h3>
          <ul className="ticks">
            <li><span>Ask for a copy of the information we hold about you.</span></li>
            <li><span>Ask us to correct anything that is wrong.</span></li>
            <li><span>Ask us to delete your account and your information.</span></li>
            <li><span>
              If you used Sign in with Google, you can remove our access at any time in your{' '}
              <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener noreferrer">Google account settings</a>.
            </span></li>
          </ul>
          <p>
            Email or call us using the details above. If you're not happy with how we handled your request, you can
            contact the{' '}
            <a href="https://www.oaic.gov.au/privacy/privacy-complaints" target="_blank" rel="noopener noreferrer">
              Office of the Australian Information Commissioner (OAIC)
            </a>.
          </p>

          <h3>Changes to this policy</h3>
          <p>
            If we change how we use your information, we'll update this page and the date at the top.
          </p>

          <p className="small policy-back"><Link to="/">← Back to the website</Link></p>
        </div>
      </div>
    </section>
  );
}
