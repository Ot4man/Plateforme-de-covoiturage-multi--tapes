import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  Compass,
  Globe2,
  Plus,
  Ticket,
  UserRound,
} from 'lucide-react';
import '@fontsource/dm-serif-display/latin-400-italic.css';
import './styles.css';
import { cities, routes } from './routes';
import { Empty, Modal, RouteCard, useStored } from './ui';
import { emptyQuery, Results, SearchForm } from './Search';
import { Booking, MyRides } from './Bookings';
import { Offer } from './Offer';
import { Profiles } from './Profiles';

const navItems = [
  ['explore', 'Explore', Compass],
  ['rides', 'My rides', Ticket],
  ['saved', 'Saved', Bookmark],
];
const go = (path) => {
  window.location.hash = '/' + path;
};

function Brand() {
  return (
    <a className="brand" href="#/explore" aria-label="Rihla home">
      <img src="/rihla.svg" alt="" />
      <span>
        rihla<span className="brand-dot">.</span>
      </span>
    </a>
  );
}

function Hero() {
  return (
    <section className="hero">
      <img
        className="hero-art"
        src="/images/atlas-road.jpg"
        fetchPriority="high"
        alt="A car full of travellers on a winding road through the Atlas Mountains"
      />
      <div className="hero-copy">
        <div className="hero-label">
          <span className="label-dot" />
          Carpooling in Morocco
        </div>
        <h1>
          Shared roads.
          <br />
          <em>Better journeys.</em>
        </h1>
        <p>
          Find a seat or share your ride with people heading
          <br className="desktop-br" /> the same way.
        </p>
      </div>
    </section>
  );
}

function App() {
  const [hash, setHash] = useState(window.location.hash);
  const [saved, setSaved] = useStored('rihla.saved-routes.v1', []);
  const [profiles, setProfiles] = useStored('rihla.profiles.v1', {});
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    function changed() {
      setHash(window.location.hash);
      setModal(null);
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, []);
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(''), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  const [path, queryString] = hash.replace(/^#\/?/, '').split('?');
  const params = new URLSearchParams(queryString);
  const query = { ...emptyQuery, ...Object.fromEntries(params) };
  const knownPages = ['saved', 'offer', 'routes', 'rides', 'search'];
  const page =
    knownPages.includes(path) && (path !== 'search' || (query.from && query.to)) ? path : 'explore';
  const discover = ['explore', 'routes', 'search'].includes(page);
  useEffect(() => {
    const titles = {
      explore: 'Carpooling in Morocco',
      search: 'Find a ride',
      saved: 'Saved routes',
      offer: 'Offer a ride',
      routes: 'All routes',
      rides: 'My rides',
    };
    document.title = titles[page] + ' · Rihla';
  }, [page]);
  function search(values) {
    setRefresh((v) => v + 1);
    go('search?' + new URLSearchParams(values).toString());
  }
  function toggle(id) {
    const removing = saved.includes(id);
    setSaved((s) => (removing ? s.filter((x) => x !== id) : [...s, id]));
    setToast(removing ? 'Route removed from Saved' : 'Route saved');
  }
  function created(role, profile) {
    setProfiles((current) => ({ ...current, [role]: profile }));
    setToast('Profile created');
  }
  const cardGrid = (list) => (
    <div className="card-grid">
      {list.map((route) => (
        <RouteCard
          key={route.id}
          route={route}
          saved={saved.includes(route.id)}
          toggle={toggle}
          search={(from, to) => search({ ...emptyQuery, from, to })}
        />
      ))}
    </div>
  );
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main').focus();
        }}
      >
        Skip to content
      </a>
      <header className="site-header">
        <div className="container header-content">
          <Brand />
          <nav aria-label="Main navigation">
            {navItems.map(([id, name, Icon]) => {
              const active = page === id || (id === 'explore' && discover);
              return (
                <a
                  key={id}
                  href={'#/' + id}
                  className={active ? 'nav-link current' : 'nav-link'}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon size={16} />
                  {name}
                </a>
              );
            })}
          </nav>
          <div className="header-actions">
            <a className="offer-btn" href="#/offer">
              <Plus size={17} />
              Offer a ride
            </a>
            <button
              className="profile-btn"
              aria-label="Open profiles"
              onClick={() => setModal({ type: 'profile' })}
            >
              <span>
                <UserRound size={19} />
              </span>
              <ChevronDown size={12} />
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex="-1" className="container">
        {page === 'explore' && (
          <>
            <Hero />
            <SearchForm key="home-search" submit={search} />
            <section className="section popular">
              <div className="section-head">
                <div>
                  <div className="eyebrow">
                    <span className="tiny-line" />
                    Route discovery
                  </div>
                  <h2>Popular routes</h2>
                </div>
                <a className="all-link" href="#/routes">
                  View all routes <ArrowUpRight size={16} />
                </a>
              </div>
              {cardGrid(routes.slice(0, 3))}
            </section>
          </>
        )}
        {page === 'search' && (
          <div className="results-page">
            <SearchForm key={hash} initial={query} submit={search} />
            <Results
              query={query}
              refresh={refresh}
              book={(ride) => setModal({ type: 'book', ride })}
              clear={() => go('explore')}
            />
          </div>
        )}
        {(page === 'saved' || page === 'routes') && (
          <section className="inner-page">
            <div className="eyebrow">
              {page === 'saved' ? <Bookmark size={14} /> : <Compass size={14} />}Route discovery
            </div>
            <h1 className="page-title">{page === 'saved' ? 'Saved routes' : 'All routes'}</h1>
            <p className="page-intro">
              {page === 'saved'
                ? 'Your bookmarked journeys, ready to search.'
                : 'Choose a route to see its upcoming departures.'}
            </p>
            {page === 'saved' && !saved.length ? (
              <Empty
                icon={Bookmark}
                title="Save a route for later"
                action="Explore routes"
                onAction={() => go('routes')}
              >
                Tap the bookmark on a route to keep it here.
              </Empty>
            ) : (
              cardGrid(page === 'saved' ? routes.filter((r) => saved.includes(r.id)) : routes)
            )}
          </section>
        )}
        {page === 'rides' && (
          <MyRides
            key={hash}
            profiles={profiles}
            initialTab={params.get('tab') === 'driver' ? 'driver' : 'passenger'}
            offer={() => go('offer')}
            explore={() => go('explore')}
          />
        )}
        {page === 'offer' && (
          <Offer
            profiles={profiles}
            created={created}
            done={() => {
              setToast('Your ride is published');
              go('rides?tab=driver');
            }}
          />
        )}
      </main>
      <footer className="container footer">
        <span className="footer-brand">rihla.</span>
        <span className="footer-region">
          <Globe2 size={14} />
          Morocco<span className="footer-dot">·</span>MAD
        </span>
      </footer>
      <datalist id="city-list">
        {cities.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      {modal && (
        <Modal
          title={modal.type === 'profile' ? 'Your profiles' : 'Ride details'}
          close={() => setModal(null)}
        >
          {modal.type === 'profile' ? (
            <Profiles profiles={profiles} created={created} />
          ) : (
            <Booking
              ride={modal.ride}
              count={query.seats}
              profiles={profiles}
              created={created}
              done={() => {
                setModal(null);
                setToast('Your seats are reserved');
                go('rides');
              }}
            />
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
