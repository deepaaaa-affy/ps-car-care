import { useId, useState } from 'react';
import Illustration from '../components/Illustration';
import { FAQS } from '../data/siteContent';

function FaqItem({ f, open, onToggle }) {
  const id = useId();
  return (
    <li className={'faq-item' + (open ? ' open' : '')}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <span>{f.q}</span>
          <span className="plus" aria-hidden="true" />
        </button>
      </h3>
      <div className="faq-a" id={id} role="region" aria-label={f.q} inert={!open ? '' : undefined}>
        <div>
          <div className="faq-body">
            <figure className="pic">
              {f.photo ? <img src={f.photo} alt="" loading="lazy" /> : <Illustration scene={f.scene} />}
            </figure>
            <p>{f.a}</p>
          </div>
        </div>
      </div>
    </li>
  );
}

// FAQ structured data so Google can show the questions in search results
const jsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export default function Faq() {
  const [open, setOpen] = useState(0); // first question open, so people see what an answer looks like
  return (
    <section className="view on">
      <div className="wrap">
        <h2>Questions, answered</h2>
        <p className="sub">The things customers ask us most. Anything else? Call 0466 471 392.</p>
        <ul className="faq">
          {FAQS.map((f, i) => (
            <FaqItem key={f.q} f={f} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
          ))}
        </ul>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </div>
    </section>
  );
}
