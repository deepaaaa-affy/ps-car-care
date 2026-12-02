// Shop location. Change ADDRESS to the exact street address (as you would type it into Google Maps).
// The map and the "Get directions" link both use it. No Google API key is needed.
const ADDRESS = 'Albury NSW 2640, Australia';
const MAP_SRC = `https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS)}&z=15&output=embed`;
const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ADDRESS)}`;

export default function Contact() {
  return (
    <section className="view on">
      <div className="wrap">
        <h2>Contact us</h2>
        <p className="sub">Prakash Sigdel · Owner / Contact</p>
        <div className="cols">
          <div><h3>Phone</h3><p><a href="tel:0466471392">0466 471 392</a></p></div>
          <div><h3>Email</h3><p><a href="mailto:ps.carcare26@gmail.com">ps.carcare26@gmail.com</a></p></div>
          <div><h3>Facebook</h3><p><a href="https://www.facebook.com/share/1EgiVpUxdJ/" target="_blank" rel="noopener noreferrer">PS Car Care on Facebook</a></p></div>
          <div><h3>Location</h3><p>{ADDRESS}</p></div>
        </div>

        <div className="map">
          <iframe
            title="PS Car Care location on Google Maps"
            src={MAP_SRC}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
        <p style={{ marginTop: 12 }}>
          <a className="btn alt" href={DIRECTIONS} target="_blank" rel="noopener noreferrer">Get directions</a>
        </p>
      </div>
    </section>
  );
}
