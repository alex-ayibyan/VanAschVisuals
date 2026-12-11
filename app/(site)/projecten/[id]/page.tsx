import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProject, getProjectPhotos, getProjects } from '@/lib/projects';
import { cldUrl } from '@/lib/cloudinary';
import ProjectDetail from '@/components/portfolio/ProjectDetail';

// Re-fetch from Firestore at most once a minute, so admin changes show up quickly
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

// Pre-build the known projects; new ones are rendered on first visit
export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = await getProject(id);
  if (!project) return {};
  const description =
    project.description ||
    [project.title, project.year, project.location].filter(Boolean).join(' — ');
  const image = project.coverUrl ? cldUrl(project.coverUrl, 'card') : undefined;
  return {
    title: project.title,
    description,
    alternates: { canonical: `/projecten/${project.id}` },
    openGraph: {
      title: project.title,
      description,
      url: `/projecten/${project.id}`,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: { title: project.title, description, ...(image ? { images: [image] } : {}) },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const [project, projects] = await Promise.all([getProject(id), getProjects()]);
  if (!project) notFound();

  const photos = await getProjectPhotos(project);
  // Next project in admin order, skipping ones without a cover (nothing to show there yet)
  const index = projects.findIndex((p) => p.id === project.id);
  const nextProject =
    projects
      .slice(index + 1)
      .concat(projects.slice(0, Math.max(index, 0)))
      .find((p) => p.coverUrl && p.id !== project.id) ?? null;

  return <ProjectDetail project={project} photos={photos} nextProject={nextProject} />;
}
