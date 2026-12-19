import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import CaseCard from '../components/CaseCard.jsx';

export default function Cases({ mine = false }) {
  const [cases, setCases] = useState([]);
  const [filters, setFilters] = useState({ status: '', urgency: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = mine ? {} : Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get(mine ? '/cases/mine' : '/cases', { params });
      setCases(data);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, [mine, filters]);

  const act = async (fn) => {
    try { await fn(); await load(); } catch (e) { setError(errMsg(e)); }
  };
  const accept = (id) => act(() => api.patch(`/cases/${id}/accept`));
  const advance = (id, status) => act(() => api.patch(`/cases/${id}/status`, { status }));

  return (
    <section>
      <h1>{mine ? 'Your cases' : 'Animals waiting for help'}</h1>
      {!mine && (
        <div className="filters">
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} aria-label="Filter by status">
            <option value="">Any status</option>
            <option>Reported</option><option>Accepted</option><option>Rescued</option><option>Released</option>
          </select>
          <select value={filters.urgency} onChange={(e) => setFilters({ ...filters, urgency: e.target.value })} aria-label="Filter by urgency">
            <option value="">Any urgency</option>
            <option>High</option><option>Medium</option><option>Low</option>
          </select>
        </div>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {loading ? <p>Loading cases…</p> : cases.length === 0 ? (
        <p className="empty">No cases here yet.</p>
      ) : (
        <div className="grid">{cases.map((c) => <CaseCard key={c._id} c={c} onAccept={accept} onAdvance={advance} />)}</div>
      )}
    </section>
  );
}
