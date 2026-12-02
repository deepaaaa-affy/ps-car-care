import { useEffect, useState } from 'react';
import Illustration from '../components/Illustration';
import { loadReviews } from '../reviews';

const STAR = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z';

// Star rating that can show fractions (e.g. 4.6)
export function Stars({ value = 0, size = 18 }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  const row = (cls) => (
    <span className={cls}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path d={STAR} /></svg>
      ))}
    </span>
  );
  return (
    <span className="stars" role="img" aria-label={`${value} out of 5 stars`}>
      {row('s-off')}
      <span className="s-on-wrap" style={{ width: pct + '%' }}>{row('s-on')}</span>
    </span>
  );
}

// "How was your visit?" Any star opens Google's review form. Every rating goes to Google,
// good or bad: Google doesn't allow sending only happy customers there.
function RatePicker({ href }) {
  const [hover, setHover] = useState(0);
  const words = ['', 'Poor', 'Not great', 'Good', 'Great', 'Excellent'];
  return (
    <div className="rate">
      <h3>How was your visit?</h3>
      <p className="small" style={{ margin: '2px 0 10px' }}>Tap a star to rate us on Google. It takes a minute and helps other drivers in Albury.</p>
      <div className="rate-stars" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <a key={n} href={href} target="_blank" rel="noopener noreferrer"
            className={n <= hover ? 'on' : undefined}
            onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)}
            aria-label={`Rate ${n} star${n > 1 ? 's' : ''} on Google (opens Google)`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>
          </a>
        ))}
        <span className="rate-word" aria-hidden="true">{words[hover]}</span>
      </div>
    </div>
  );
}

function ReviewCard({ r }) {
  const [more, setMore] = useState(false);
  const long = r.text.length > 220;
  return (
    <li className="rv-card">
      <div className="rv-head">
        {r.photo
          ? <img src={r.photo} alt="" width="38" height="38" loading="lazy" referrerPolicy="no-referrer" />
          : <span className="rv-av" aria-hidden="true">{r.author[0]}</span>}
        <div>
          {r.authorUri ? <a href={r.authorUri} target="_blank" rel="noopener noreferrer"><b>{r.author}</b></a> : <b>{r.author}</b>}
          <div className="small">{r.when}</div>
        </div>
      </div>
      <Stars value={r.rating} size={15} />
      {r.text && <p className={more || !long ? '' : 'clamp'}>{r.text}</p>}
      {long && <button type="button" className="linkish small" onClick={() => setMore(!more)}>{more ? 'Show less' : 'Read more'}</button>}
    </li>
  );
}

export default function Reviews() {
  const [d, setD] = useState(null);
  useEffect(() => { loadReviews().then(setD); }, []);

  const has = d?.live && d.rating;
  return (
    <section className="view on">
      <div className="wrap">
        <h2>What drivers say</h2>
        <p className="sub">Real reviews from our Google page. Had your car done with us? We'd love to hear how it went.</p>

        <div className="rv-top">
          <div className="rv-sum ticket">
            {!d ? (
              <div aria-busy="true"><span className="skel" style={{ width: 90, height: 44 }} /><span className="skel" style={{ width: '70%', marginTop: 10 }} /></div>
            ) : has ? (
              <>
                <div className="rv-score"><b>{d.rating.toFixed(1)}</b><div><Stars value={d.rating} size={22} /><div className="small">{d.count} Google review{d.count === 1 ? '' : 's'}</div></div></div>
                <div className="row" style={{ marginTop: 14 }}>
                  <a className="btn" href={d.links.write} target="_blank" rel="noopener noreferrer">Write a review</a>
                  <a className="btn alt" href={d.links.read} target="_blank" rel="noopener noreferrer">Read all on Google</a>
                </div>
              </>
            ) : (
              <>
                <Illustration scene="detail" className="rv-ill" />
                <h3>Find us on Google</h3>
                <p className="small" style={{ margin: '4px 0 12px' }}>See our rating and reviews, or be one of the first to leave one.</p>
                <div className="row" style={{ marginTop: 0 }}>
                  <a className="btn" href={d.links.write} target="_blank" rel="noopener noreferrer">Write a review</a>
                  <a className="btn alt" href={d.links.read} target="_blank" rel="noopener noreferrer">See our reviews</a>
                </div>
              </>
            )}
          </div>
          <RatePicker href={d?.links.write || '#'} />
        </div>

        {!d && (
          <ul className="rv-grid" aria-busy="true">
            {[0, 1, 2].map((n) => <li key={n} className="rv-card"><span className="skel" style={{ width: '50%' }} /><span className="skel" /><span className="skel" style={{ width: '85%' }} /></li>)}
          </ul>
        )}
        {d?.reviews?.length > 0 && (
          <>
            <ul className="rv-grid">{d.reviews.map((r, i) => <ReviewCard key={i} r={r} />)}</ul>
            <p className="small rv-src">Reviews from Google</p>
          </>
        )}
      </div>
    </section>
  );
}
