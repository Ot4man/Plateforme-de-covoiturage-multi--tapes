import { useState } from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  CalendarDays,
  ChevronDown,
  CircleDot,
  MapPin,
  Search,
  UsersRound,
} from 'lucide-react';
import { api, formatDate, formatTime, localDate, localMinute, money } from './api';
import { Empty, Status, useResource } from './ui';

export const emptyQuery = { from: '', to: '', date: '', seats: '1' };

export function SearchForm({ initial, submit }) {
  const [values, set] = useState({ ...emptyQuery, ...initial });
  const [error, setError] = useState('');
  function change(key, value) {
    set({ ...values, [key]: value });
    setError('');
  }
  function search(event) {
    event.preventDefault();
    const from = values.from.trim(),
      to = values.to.trim();
    if (!from || !to) return setError('Enter a departure and an arrival city.');
    if (from.toLowerCase() === to.toLowerCase()) return setError('Choose two different cities.');
    submit({ ...values, from, to });
  }
  return (
    <form className="search-form" onSubmit={search} aria-label="Find a ride">
      <div className="search-fields">
        <label className="search-field">
          <CircleDot className="field-icon" />
          <span>
            <span className="field-title">Leaving from</span>
            <input
              name="from"
              list="city-list"
              placeholder="Departure city"
              required
              maxLength={100}
              value={values.from}
              onChange={(e) => change('from', e.target.value)}
            />
          </span>
        </label>
        <button
          type="button"
          className="swap"
          aria-label="Swap departure and arrival cities"
          onClick={() => set({ ...values, from: values.to, to: values.from })}
        >
          <ArrowRightLeft size={14} />
        </button>
        <label className="search-field">
          <MapPin className="field-icon" />
          <span>
            <span className="field-title">Going to</span>
            <input
              name="to"
              list="city-list"
              placeholder="Arrival city"
              required
              maxLength={100}
              value={values.to}
              onChange={(e) => change('to', e.target.value)}
            />
          </span>
        </label>
        <label className="search-field">
          <CalendarDays className="field-icon" />
          <span>
            <span className="field-title">When</span>
            <span className="date-wrap">
              <span>{values.date ? formatDate(values.date + 'T12:00') : 'Any date'}</span>
              <input
                type="date"
                name="date"
                min={localDate()}
                value={values.date}
                aria-label="Travel date"
                onClick={(e) => e.currentTarget.showPicker?.()}
                onChange={(e) => change('date', e.target.value)}
              />
            </span>
          </span>
        </label>
        <label className="search-field seat-field">
          <UsersRound className="field-icon" />
          <span>
            <span className="field-title">Passengers</span>
            <span className="seat-select">
              <select
                name="seats"
                value={values.seats}
                onChange={(e) => change('seats', e.target.value)}
              >
                {Array.from({ length: 8 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1} {i === 0 ? 'seat' : 'seats'}
                  </option>
                ))}
              </select>
              <ChevronDown size={13} />
            </span>
          </span>
        </label>
        <button className="primary-btn search-submit">
          <Search size={18} />
          Search rides
        </button>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

export function Results({ query, book, clear, refresh }) {
  const { data, ...status } = useResource(
    async (signal) => {
      const params = new URLSearchParams({
        villeDepart: query.from,
        villeArrivee: query.to,
        nombrePlaces: query.seats,
        dateDepart: query.date ? query.date + 'T00:00:00' : localMinute(),
      });
      const rides = await api('/trips/search?' + params, { signal });
      return rides
        .filter(
          (r) =>
            r.heureDepart >= localMinute() &&
            (!query.date || r.heureDepart.slice(0, 10) === query.date),
        )
        .sort((a, b) => a.heureDepart.localeCompare(b.heureDepart));
    },
    [query.from, query.to, query.date, query.seats, refresh],
  );
  return (
    <section className="section">
      <div className="section-head">
        <div>
          <div className="eyebrow">Search results</div>
          <h1 className="page-title">
            {query.from} <ArrowRight /> {query.to}
          </h1>
          <p>
            {query.date ? formatDate(query.date + 'T12:00') : 'Any date'} · {query.seats}{' '}
            {query.seats === '1' ? 'seat' : 'seats'}
          </p>
        </div>
        <button className="secondary-btn" onClick={clear}>
          Explore routes
        </button>
      </div>
      <Status {...status} />
      {data?.length === 0 && (
        <Empty icon={Search} title="No rides found">
          Try another day, a different city, or fewer seats.
        </Empty>
      )}
      <div className="ride-list">
        {data?.map((ride) => (
          <article key={ride.trajetId} className="ride-row">
            <div className="date-tile">
              <CalendarDays size={19} />
              <strong>{formatTime(ride.heureDepart)}</strong>
            </div>
            <div className="ride-summary">
              <span className="muted small">{formatDate(ride.heureDepart)}</span>
              <h3>
                {ride.villeDepart} <ArrowRight size={17} /> {ride.villeArrivee}
              </h3>
              <span className="muted small">{ride.placesDisponibles} seats available</span>
            </div>
            <div className="ride-price">
              <strong>{money(ride.prixParPlace)}</strong>
              <span>per seat</span>
            </div>
            <button className="primary-btn" onClick={() => book(ride)}>
              View ride
              <ArrowRight size={15} />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
