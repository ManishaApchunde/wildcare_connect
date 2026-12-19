import { useAuth } from '../context/AuthContext.jsx';

const NEXT = { Accepted: 'Rescued', Rescued: 'Released' };

export default function CaseCard({ c, onAccept, onAdvance }) {
  const { user } = useAuth();
  const isRescuer = user.role === 'rescuer';
  const mine = c.assignedTo && c.assignedTo._id === user.id;

  return (
    <article className={`case u-${c.urgency}`}>
      <div className="case-head">
        <h3>{c.animalType}</h3>
        <span className={`status s-${c.status}`}>{c.status}</span>
      </div>
      {c.imageUrl && <img src={c.imageUrl} alt={c.animalType} loading="lazy" />}
      <p>{c.description}</p>
      <dl>
        <div><dt>Location</dt><dd>{c.location}</dd></div>
        <div><dt>Urgency</dt><dd>{c.urgency}</dd></div>
        <div><dt>Reported by</dt><dd>{c.reportedBy?.name}</dd></div>
        {c.assignedTo && <div><dt>Rescuer</dt><dd>{c.assignedTo.name}</dd></div>}
      </dl>
      {isRescuer && c.status === 'Reported' && <button className="primary" onClick={() => onAccept(c._id)}>Take this case</button>}
      {isRescuer && mine && NEXT[c.status] && (
        <button className="primary" onClick={() => onAdvance(c._id, NEXT[c.status])}>Mark as {NEXT[c.status]}</button>
      )}
    </article>
  );
}
