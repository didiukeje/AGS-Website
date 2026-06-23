import { useParams, Link } from 'react-router-dom';
import { projects } from '../../data/index.js';

export default function ProjectDetail() {
  const { id } = useParams();
  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <div className="section-container py-20 text-center">
        <h1 className="section-title">Project Not Found</h1>
        <Link to="/projects" className="btn-primary mt-6 inline-flex">Back to Projects</Link>
      </div>
    );
  }

  return (
    <div className="section-container py-20">
      <Link to="/projects" className="text-sm text-[var(--color-ags-primary)] hover:underline mb-6 inline-flex items-center gap-1">
        ← Back to Projects
      </Link>
      <h1 className="section-title mt-4">{project.title}</h1>
      <p className="section-subtitle">{project.short_description}</p>
      <p className="mt-8 text-sm text-gray-400 italic">(Full Project Detail page coming next step)</p>
    </div>
  );
}
