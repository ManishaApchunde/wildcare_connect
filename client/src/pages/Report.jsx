import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function Report() {
  const [form, setForm] = useState({ animalType: '', description: '', location: '', urgency: 'Medium', imageUrl: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/cases', form);
      nav('/mine');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel narrow" onSubmit={submit}>
      <h1>Report an animal in need</h1>
      <label>Animal<input placeholder="e.g. Owl, monitor lizard, dog" value={form.animalType} onChange={set('animalType')} required /></label>
      <label>What happened?<textarea rows="4" maxLength={500} value={form.description} onChange={set('description')} required /></label>
      <label>Where is it?<input placeholder="Landmark, area, city" value={form.location} onChange={set('location')} required /></label>
      <label>How urgent?
        <select value={form.urgency} onChange={set('urgency')}>
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
      </label>
      <label>Photo link (optional)<input type="url" value={form.imageUrl} onChange={set('imageUrl')} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? 'Sending…' : 'Send report'}</button>
    </form>
  );
}
