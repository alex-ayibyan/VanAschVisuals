import { ViewTransition } from 'react';
import Link from 'next/link';
import { coverTransitionName } from '@/lib/transitionNames';
import { Photo, Project } from '@/types';
import BlurImage from './BlurImage';
import GallerySection from './GallerySection';

interface ProjectDetailProps {
  project: Project;
  photos: Photo[];
  nextProject: Project | null;
}

export default function ProjectDetail({ project, photos, nextProject }: ProjectDetailProps) {
  const meta = [project.year, project.location].filter(Boolean);

  return (
    <article className="story">
      {/* Reading progress, driven by scroll position in CSS */}
      <div className="story-progress" aria-hidden="true" />

      <header className={`story-hero${project.coverUrl ? '' : ' story-hero--plain'}`}>
        {project.coverUrl && (
          <div className="story-hero-media">
            <ViewTransition name={coverTransitionName(project.id)} share="morph" default="none">
              <BlurImage src={project.coverUrl} preset="full" alt="" eager className="story-hero-img" />
            </ViewTransition>
          </div>
        )}
        <div className="story-hero-content">
          {meta.length > 0 && <p className="story-kicker">{meta.join(' — ')}</p>}
          <h1 className="story-title">{project.title}</h1>
        </div>
      </header>

      {project.description && (
        <div className="story-intro">
          <span className="story-intro-label">Over dit project</span>
          <p>{project.description}</p>
        </div>
      )}

      <div className="story-parts">
        {project.parts.map((part, i) => (
          <GallerySection
            key={part.id}
            part={part}
            partIndex={i}
            projectTitle={project.title}
            photos={photos.filter((p) => p.partId === part.id)}
          />
        ))}
      </div>

      {nextProject && (
        <Link
          href={`/projecten/${nextProject.id}`}
          transitionTypes={['nav-forward']}
          className="story-next"
        >
          {nextProject.coverUrl && (
            <ViewTransition name={coverTransitionName(nextProject.id)} share="morph" default="none">
              <BlurImage src={nextProject.coverUrl} preset="large" alt="" className="story-next-media" />
            </ViewTransition>
          )}
          <span className="story-next-label">Volgend project</span>
          <span className="story-next-title">
            {nextProject.title} <span className="story-next-arrow">→</span>
          </span>
        </Link>
      )}
    </article>
  );
}
