'use client';

import { ViewTransition } from 'react';
import Link from 'next/link';
import { Project } from '@/types';
import { coverTransitionName } from '@/lib/transitionNames';
import BlurImage from './BlurImage';

interface ProjectsOverviewProps {
  projects: Project[];
}

export default function ProjectsOverview({ projects }: ProjectsOverviewProps) {
  return (
    <section className="section" id="projects">
      <div className="section-head reveal">
        <h2 className="section-title">Projecten</h2>
        <span className="section-count">
          {String(projects.length).padStart(2, '0')} — Portfolio
        </span>
      </div>

      <ol className="plist">
        {projects.map((project, i) => {
          const meta = [project.year, project.location].filter(Boolean).join(' — ');
          const index = <span className="plist-index">{String(i + 1).padStart(2, '0')}</span>;

          // Without a cover there is nothing to show yet: a quiet row instead of a link
          if (!project.coverUrl) {
            return (
              <li key={project.id} id={`project-${project.id}`} className="plist-item reveal">
                <div className="plist-link is-upcoming">
                  {index}
                  <span className="plist-thumb" aria-hidden="true" />
                  <span className="plist-title">{project.title}</span>
                  <span className="plist-meta">{meta || 'Binnenkort'}</span>
                </div>
              </li>
            );
          }

          return (
            <li key={project.id} id={`project-${project.id}`} className="plist-item reveal">
              <Link
                href={`/projecten/${project.id}`}
                transitionTypes={['nav-forward']}
                className="plist-link"
              >
                {index}
                {/* Thumbnail on touch screens only (hidden with a mouse); morphs into the project hero */}
                <span className="plist-thumb">
                  <ViewTransition name={coverTransitionName(project.id)} share="morph" default="none">
                    <BlurImage src={project.coverUrl} preset="thumb" alt="" />
                  </ViewTransition>
                </span>
                <span className="plist-title">{project.title}</span>
                <span className="plist-meta">{meta}</span>
                <span className="plist-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
