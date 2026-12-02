import { useEffect, useState } from 'react';
import { api } from '../api';

// Drag-to-compare slider. With photos it shows the real job; without, the original placeholder.
function BeforeAfter({ item }) {
  const [pos, setPos] = useState(50);
  return (
    <figure className="ba-item">
      <div className={'ba' + (item ? ' photo' : '')} style={{ '--p': pos + '%' }}>
        <div className="a">
          {item ? <><img src={item.before.url} alt={`Before: ${item.title || 'car'}`} loading="lazy" /><span className="tag">Before</span></> : 'Before: swirl marks'}
        </div>
        <div className="d">
          {item ? <><img src={item.after.url} alt={`After: ${item.title || 'car'}`} loading="lazy" /><span className="tag">After</span></> : 'After: mirror gloss'}
        </div>
        <span className="h" />
        <input type="range" min="0" max="100" value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Compare before and after" />
      </div>
      {item?.title && <figcaption>{item.title}</figcaption>}
    </figure>
  );
}

export default function Gallery() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    api('/gallery').then(setItems).catch(() => setItems([]));
  }, []);

  const real = items && items.length > 0;
  return (
    <section className="view on">
      <div className="wrap">
        <h2>Before and after</h2>
        <p className="sub">{real ? 'Drag the handle to compare. Real jobs from our workshop.' : 'Drag to compare. Real jobs will appear here.'}</p>
        <div className="ba-grid">
          {real ? items.map((it) => <BeforeAfter key={it._id} item={it} />) : <BeforeAfter />}
        </div>
      </div>
    </section>
  );
}
