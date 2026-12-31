import { useState } from 'react';
import { ArrowRight, CarFront, MapPinned, Plus, X } from 'lucide-react';
import { api, localMinute } from './api';
import { Field, Status, useResource } from './ui';
import { Registration } from './Profiles';

function VehicleForm({ driverId, done }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      const vehicle = await api('/vehicles', {
        method: 'POST',
        body: { ...fields, capacite: Number(fields.capacite), driverId },
      });
      done(vehicle);
    } catch (cause) {
      setError(cause.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="stack" onSubmit={submit}>
      <p className="info-note">
        <CarFront size={19} />
        Add the vehicle you’ll be driving.
      </p>
      <div className="two-col">
        <Field label="Make">
          <input name="marque" placeholder="Dacia" required />
        </Field>
        <Field label="Model">
          <input name="modele" placeholder="Logan" required />
        </Field>
      </div>
      <Field label="Registration plate">
        <input name="immatriculation" required />
      </Field>
      <Field label="Passenger capacity">
        <input name="capacite" type="number" min="1" max="8" defaultValue="3" required />
      </Field>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary-btn wide" disabled={busy}>
        {busy ? 'Saving vehicle…' : 'Save vehicle'}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}

let nextStop = 0;
const newStop = () => ({ key: ++nextStop, ville: '', heurePassage: '', prixDepuisDepart: '' });

function JourneyForm({ driverId, vehicles, vehicleId, setVehicleId, addVehicle, done }) {
  const [stops, setStops] = useState(() => [{ ...newStop(), prixDepuisDepart: 0 }, newStop()]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function update(index, key, value) {
    setStops(stops.map((s, i) => (i === index ? { ...s, [key]: value } : s)));
  }
  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const pointsArret = stops.map((s, ordre) => ({
      ordre,
      ville: s.ville.trim(),
      heurePassage: s.heurePassage,
      prixDepuisDepart: Number(s.prixDepuisDepart),
    }));
    if (
      pointsArret.some((s) => !s.ville) ||
      new Set(pointsArret.map((s) => s.ville.toLowerCase())).size !== stops.length
    )
      return setError('Enter a different city for every stop.');
    if (stops.some((s, i) => i && s.heurePassage <= stops[i - 1].heurePassage))
      return setError('Each stop must be later than the previous stop.');
    if (pointsArret.some((s, i) => i && s.prixDepuisDepart <= pointsArret[i - 1].prixDepuisDepart))
      return setError('The fare from departure must increase at each stop.');
    setBusy(true);
    setError('');
    try {
      await api('/trips', {
        method: 'POST',
        body: {
          driverId,
          vehicleId: Number(vehicleId),
          placesProposees: Number(fields.get('seats')),
          pointsArret,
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
    <form className="stack" onSubmit={submit}>
      <div className="frame-head">
        <h2>Your vehicle</h2>
        <button type="button" className="text-btn" onClick={addVehicle}>
          <Plus size={14} />
          Add vehicle
        </button>
      </div>
      <div className="two-col">
        <Field label="Vehicle">
          <select value={vehicleId} onChange={(e) => setVehicleId(Number(e.target.value))}>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.marque} {v.modele} · {v.immatriculation}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Available seats">
          <input
            name="seats"
            type="number"
            min="1"
            max={vehicles.find((v) => v.id === vehicleId)?.capacite}
            defaultValue="1"
            required
          />
        </Field>
      </div>
      <div className="frame-head">
        <h2>Itinerary</h2>
        <button
          className="text-btn"
          type="button"
          onClick={() => setStops([...stops.slice(0, -1), newStop(), stops.at(-1)])}
        >
          <Plus size={14} />
          Add stop
        </button>
      </div>
      {stops.map((stop, i) => (
        <fieldset className="stop-box" key={stop.key}>
          <legend>
            {i === 0 ? 'Departure' : i === stops.length - 1 ? 'Arrival' : 'Stop ' + i}
          </legend>
          <div className="stop-city">
            <Field label="City">
              <input
                list="city-list"
                value={stop.ville}
                required
                onChange={(e) => update(i, 'ville', e.target.value)}
              />
            </Field>
            {i > 0 && i < stops.length - 1 && (
              <button
                type="button"
                className="icon-btn"
                aria-label={'Remove stop ' + i}
                onClick={() => setStops(stops.filter((s) => s.key !== stop.key))}
              >
                <X size={17} />
              </button>
            )}
          </div>
          <div className="two-col">
            <Field label="Date and time">
              <input
                type="datetime-local"
                min={i ? stops[i - 1].heurePassage || localMinute() : localMinute()}
                value={stop.heurePassage}
                required
                onChange={(e) => update(i, 'heurePassage', e.target.value)}
              />
            </Field>
            {i > 0 && (
              <Field label="Fare from departure (MAD)">
                <input
                  type="number"
                  step=".01"
                  min=".01"
                  required
                  value={stop.prixDepuisDepart}
                  onChange={(e) => update(i, 'prixDepuisDepart', e.target.value)}
                />
              </Field>
            )}
          </div>
        </fieldset>
      ))}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary-btn wide" disabled={busy}>
        {busy ? 'Publishing…' : 'Publish ride'}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}

function DriverOffer({ driverId, done }) {
  const [adding, setAdding] = useState(false);
  const [preferred, setPreferred] = useState(null);
  const [addedVehicles, setAddedVehicles] = useState([]);
  const { data, ...status } = useResource(
    (signal) => api('/vehicles/driver/' + driverId, { signal }),
    [driverId],
  );
  if (!data) return <Status {...status} />;
  const vehicles = [...data, ...addedVehicles];
  function vehicleCreated(vehicle) {
    setAddedVehicles((current) => [...current, vehicle]);
    setPreferred(vehicle.id);
    setAdding(false);
  }
  return (
    <>
      {(adding || vehicles.length === 0) && (
        <>
          {adding && (
            <button className="text-btn back-link" onClick={() => setAdding(false)}>
              Back to itinerary
            </button>
          )}
          <VehicleForm driverId={driverId} done={vehicleCreated} />
        </>
      )}
      {vehicles.length > 0 && (
        <div hidden={adding}>
          <JourneyForm
            driverId={driverId}
            vehicles={vehicles}
            vehicleId={preferred || vehicles[0].id}
            setVehicleId={setPreferred}
            addVehicle={() => setAdding(true)}
            done={done}
          />
        </div>
      )}
    </>
  );
}

export function Offer({ profiles, created, done }) {
  return (
    <section className="inner-page form-page">
      <div className="eyebrow">
        <MapPinned size={14} />
        For drivers
      </div>
      <h1 className="page-title">Offer a ride</h1>
      <p className="page-intro">Share your route and choose how many seats to offer.</p>
      <div className="form-frame">
        {profiles.driver ? (
          <DriverOffer driverId={profiles.driver.driverId} done={done} />
        ) : (
          <Registration role="driver" created={created} />
        )}
      </div>
    </section>
  );
}
