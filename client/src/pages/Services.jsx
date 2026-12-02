import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, servicePrice } from '../api';
import Illustration from '../components/Illustration';
import { serviceInfo } from '../data/siteContent';

// One line of the menu. "Details" opens a panel with a picture and what the service includes.
function ServiceItem({ s, open, onToggle }) {
  const info = serviceInfo(s.name);
  const id = useId();
  return (
    <li className={open ? 'open' : undefined}>
      <b>{s.name}</b>
      <span className="dots" />
      <span className="pr">{servicePrice(s)}</span>
      <p>
        <span>{s.description}{s.priceNote && <> · Price {s.priceNote}</>} · {s.duration}</span>
        <span className="svc-acts">
          <button type="button" className="btn alt svc-tog" aria-expanded={open} aria-controls={id} onClick={onToggle}>
            {open ? 'Less' : 'Details'} <span className="chev" aria-hidden="true" />
          </button>
          <Link className="btn" to={`/book?service=${s._id}`}>Book this</Link>
        </span>
      </p>

      <div className="svc-more" id={id} role="region" aria-label={`${s.name} details`} inert={!open ? '' : undefined}>
        <div>
          <div className="svc-panel">
            <figure className="pic">
              {info.photo ? <img src={info.photo} alt={s.name} loading="lazy" /> : <Illustration scene={info.scene} label={s.name} />}
            </figure>
            <div>
              <p className="svc-intro">{info.intro}</p>
              {info.includes?.length > 0 && (
                <>
                  <h4>What's included</h4>
                  <ul className="ticks">{info.includes.map((t) => <li key={t}>{t}</li>)}</ul>
                </>
              )}
              <dl className="svc-facts">
                <div><dt>Time</dt><dd>{s.duration}</dd></div>
                <div><dt>Price</dt><dd>{servicePrice(s)}{s.priceNote && <>, {s.priceNote}</>}</dd></div>
                {info.bestFor && <div><dt>Best for</dt><dd>{info.bestFor}</dd></div>}
                {info.after && <div><dt>Aftercare</dt><dd>{info.after}</dd></div>}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function Services() {
  const [services, setServices] = useState(null);
  const [err, setErr] = useState('');
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    api('/services').then(setServices).catch((e) => setErr(e.message));
  }, []);

  return (
    <section className="view on">
      <div className="wrap">
        <h2>The service menu</h2>
        <p className="sub">Price ranges depend on your car's size and condition. Open any service to see what's included. Final prices are confirmed after we see the vehicle.</p>
        {err && <p className="err">{err}</p>}

        {!services && !err && (
          <ul className="menu" aria-busy="true" aria-label="Loading services">
            {[0, 1, 2, 3].map((n) => (
              <li key={n} className="skel-row"><span className="skel" style={{ width: '42%' }} /><span /><span className="skel" style={{ width: 70 }} /><span className="skel" style={{ gridColumn: '1/-1', width: '64%' }} /></li>
            ))}
          </ul>
        )}

        {services && (
          <ul className="menu svc">
            {services.map((s) => (
              <ServiceItem key={s._id} s={s} open={openId === s._id} onToggle={() => setOpenId(openId === s._id ? null : s._id)} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
