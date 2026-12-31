import { useState } from 'react';
import { ArrowRight, CarFront, MapPin, Ticket, UsersRound } from 'lucide-react';
import { api, formatDate, formatTime, money, orderedStops } from './api';
import { Empty, Field, Modal, Status, useResource } from './ui';
import { Registration } from './Profiles';

export function Booking({ ride, count, profiles, created, done }) {
  const [seats, setSeats] = useState(Math.min(Number(count), ride.placesDisponibles));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { data, ...status } = useResource(
    async (signal) => {
      const [trip, vehicle] = await Promise.all([
        api('/trips/' + ride.trajetId, { signal }),
        api('/vehicles/' + ride.vehiculeId, { signal }),
      ]);
      const stops = orderedStops(trip);
      const first = stops.findIndex(
        (s) => s.ville.toLowerCase() === ride.villeDepart.toLowerCase(),
      );
      const last = stops.findIndex(
        (s) => s.ville.toLowerCase() === ride.villeArrivee.toLowerCase(),
      );
      if (first < 0 || last <= first || trip.statut !== 'PUBLIE')
        throw new Error('This route has changed. Please search again.');
      return { stops: stops.slice(first, last + 1), vehicle };
    },
    [ride.trajetId, ride.villeDepart, ride.villeArrivee],
  );
  async function reserve() {
    setError('');
    setBusy(true);
    try {
      await api('/reservations', {
        method: 'POST',
        body: {
          passagerId: profiles.passenger.id,
          trajetId: ride.trajetId,
          pointMonteeId: data.stops[0].id,
          pointDescenteId: data.stops.at(-1).id,
          nombrePlaces: seats,
        },
      });
      done();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Status {...status} />
      {data && (
        <div className="stack">
          <p className="info-note">
            <CarFront size={18} />
            {data.vehicle.marque} {data.vehicle.modele} · {formatDate(ride.heureDepart)}
          </p>
          <ol className="itinerary">
            {data.stops.map((s) => (
              <li key={s.id}>
                <MapPin size={15} />
                <strong>{s.ville}</strong>
                <span>{formatTime(s.heurePassage)}</span>
              </li>
            ))}
          </ol>
          <div className="summary-line">
            <Field label="Seats">
              <select value={seats} onChange={(e) => setSeats(Number(e.target.value))}>
                {Array.from({ length: ride.placesDisponibles }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </Field>
            <div className="total">
              <span>Total fare</span>
              <strong>{money(seats * ride.prixParPlace)}</strong>
            </div>
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {profiles.passenger ? (
            <button className="primary-btn wide" disabled={busy} onClick={reserve}>
              {busy ? 'Reserving…' : 'Confirm reservation'}
              <ArrowRight size={16} />
            </button>
          ) : (
            <Registration role="passenger" created={created} />
          )}
        </div>
      )}
    </>
  );
}

const labels = {
  CONFIRMEE: 'Confirmed',
  ANNULEE: 'Cancelled',
  PUBLIE: 'Published',
  ANNULE: 'Cancelled',
  TERMINE: 'Completed',
  COMPLET: 'Full',
};

export function MyRides({ profiles, initialTab, explore, offer }) {
  const [tab, setTab] = useState(initialTab || 'passenger');
  const [cancel, setCancel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const driver = tab === 'driver';
  const profile = profiles[tab];
  const { data, ...status } = useResource(
    (signal) =>
      profile
        ? api(
            driver ? '/trips/driver/' + profile.driverId : '/reservations/passenger/' + profile.id,
            { signal },
          )
        : Promise.resolve([]),
    [tab, profile?.id],
  );
  async function confirm() {
    setBusy(true);
    setError('');
    try {
      await api((driver ? '/trips/' : '/reservations/') + cancel.id + '/cancel', {
        method: 'PATCH',
      });
      setCancel(null);
      status.retry();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="inner-page">
      <div className="eyebrow">
        <Ticket size={14} />
        Your journeys
      </div>
      <h1 className="page-title">My rides</h1>
      <div className="segmented tabs">
        <button className={!driver ? 'selected' : ''} onClick={() => setTab('passenger')}>
          <Ticket size={16} />
          Reserved
        </button>
        <button className={driver ? 'selected' : ''} onClick={() => setTab('driver')}>
          <CarFront size={16} />
          Offered
        </button>
      </div>
      <Status {...status} />
      {data?.length === 0 && (
        <Empty
          icon={driver ? CarFront : Ticket}
          title={driver ? 'Your first shared drive awaits' : 'No reservations yet'}
          action={driver ? 'Offer a ride' : 'Find a ride'}
          onAction={driver ? offer : explore}
        >
          {driver
            ? 'Publish a route and open your spare seats to other travellers.'
            : 'Your booked seats and journey details will appear here.'}
        </Empty>
      )}
      <div className="ride-list">
        {data?.map((item) => {
          const stops = driver ? orderedStops(item) : [];
          const active = ['CONFIRMEE', 'PUBLIE', 'COMPLET'].includes(item.statut);
          return (
            <article className="ride-row" key={item.id}>
              <div className="date-tile">{driver ? <CarFront /> : <Ticket />}</div>
              <div className="ride-summary">
                <span className="muted small">
                  {driver
                    ? formatDate(stops[0].heurePassage) + ' · ' + formatTime(stops[0].heurePassage)
                    : 'Reservation #' + item.id}
                </span>
                <h3>
                  {driver ? stops[0].ville : item.villeMontee}
                  <ArrowRight size={16} />
                  {driver ? stops.at(-1).ville : item.villeDescente}
                </h3>
                <span className="small muted inline">
                  <UsersRound size={14} />
                  {driver ? item.placesProposees : item.nombrePlaces}{' '}
                  {(driver ? item.placesProposees : item.nombrePlaces) === 1 ? 'seat' : 'seats'} ·{' '}
                  {driver ? 'Offered ride' : money(item.montantTotal)}
                </span>
              </div>
              <span className={'status-tag ' + (active ? 'active' : '')}>
                {labels[item.statut] || item.statut}
              </span>
              {active && (
                <button
                  className="secondary-btn small-btn"
                  onClick={() => {
                    setCancel(item);
                    setError('');
                  }}
                >
                  Cancel
                </button>
              )}
            </article>
          );
        })}
      </div>
      {cancel && (
        <Modal
          title={driver ? 'Cancel this ride?' : 'Cancel this reservation?'}
          close={() => {
            if (!busy) setCancel(null);
          }}
        >
          <div className="stack">
            <p>
              {driver
                ? 'All confirmed passengers on this ride will lose their reservations.'
                : 'You can cancel up to 24 hours before departure. Your seats will become available again.'}
            </p>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="modal-actions">
              <button className="secondary-btn" disabled={busy} onClick={() => setCancel(null)}>
                Keep {driver ? 'ride' : 'reservation'}
              </button>
              <button className="danger-btn" disabled={busy} onClick={confirm}>
                {busy ? 'Cancelling…' : 'Confirm cancellation'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
