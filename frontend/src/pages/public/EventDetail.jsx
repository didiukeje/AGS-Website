import { useParams, Link } from 'react-router-dom';
import { events } from '../../data/index.js';

export default function EventDetail() {
  const { id } = useParams();
  const event = events.find((e) => e.id === id);

  if (!event) {
    return (
      <div className="section-container py-20 text-center">
        <h1 className="section-title">Event Not Found</h1>
        <Link to="/events" className="btn-primary mt-6 inline-flex">Back to Events</Link>
      </div>
    );
  }

  return (
    <div className="section-container py-20">
      <Link to="/events" className="text-sm text-[var(--color-ags-primary)] hover:underline mb-6 inline-flex items-center gap-1">
        ← Back to Events
      </Link>
      <h1 className="section-title mt-4">{event.title}</h1>
      <p className="section-subtitle">{event.short_description}</p>
      <p className="mt-8 text-sm text-gray-400 italic">(Full Event Detail page coming next step)</p>
    </div>
  );
}
