import { useState } from 'react';
import { ArrowRight, CarFront, CircleUserRound, UserRound } from 'lucide-react';
import { api } from './api';
import { Field } from './ui';

export function Registration({ role, created }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const driver = role === 'driver';
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      const result = await api(driver ? '/drivers' : '/users', { method: 'POST', body: fields });
      created(role, {
        id: driver ? result.userId : result.id,
        ...(driver && { driverId: result.id }),
        name: fields.firstName + ' ' + fields.lastName,
      });
    } catch (cause) {
      setError(cause.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="stack" onSubmit={submit}>
      <div className="info-note">
        <CircleUserRound size={19} />
        <span>
          Create your {role} profile to {driver ? 'publish rides' : 'reserve seats'}. This browser
          will remember your profile.
        </span>
      </div>
      <div className="two-col">
        <Field label="First name">
          <input name="firstName" autoComplete="given-name" required />
        </Field>
        <Field label="Last name">
          <input name="lastName" autoComplete="family-name" required />
        </Field>
      </div>
      <Field label="Email">
        <input name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Password">
        <input
          name="password"
          type="password"
          minLength={8}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          required
        />
      </Field>
      {driver && (
        <Field label="Driving licence number">
          <input name="licenseNumber" required />
        </Field>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="primary-btn wide" disabled={busy}>
        {busy ? 'Creating profile…' : 'Create ' + role + ' profile'}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}

export function Profiles({ profiles, created }) {
  const [role, choose] = useState('passenger');
  return (
    <>
      <div className="segmented">
        {['passenger', 'driver'].map((item) => (
          <button
            key={item}
            className={item === role ? 'selected' : ''}
            onClick={() => choose(item)}
          >
            {item === 'driver' ? <CarFront size={16} /> : <UserRound size={16} />} {item}
          </button>
        ))}
      </div>
      {profiles[role] ? (
        <div className="profile-block">
          <span className="empty-icon">
            <CircleUserRound />
          </span>
          <h3>{profiles[role].name}</h3>
          <p>Your {role} profile is available on this device.</p>
        </div>
      ) : (
        <Registration key={role} role={role} created={created} />
      )}
    </>
  );
}
