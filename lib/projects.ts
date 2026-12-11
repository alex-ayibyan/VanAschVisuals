// Server-side data access for the public site.
// Projects and photos come from Firestore; when Firestore is empty or unreachable
// (or NEXT_PUBLIC_FORCE_LOCAL_PROJECTS=1 for local previews) the site falls back to
// the photos in public/images.

import { promises as fs } from 'fs';
import path from 'path';
import { cache } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { collection, getDocs, getFirestore, orderBy, query } from 'firebase/firestore';
import { firebaseConfig } from './firebaseConfig';
import { readImageSize } from './imageSize';
import { Photo, Project } from '@/types';

const FALLBACK_PROJECTS: Project[] = [
  {
    id: 'project1',
    title: 'N° by Inside Insight',
    year: '2025',
    location: 'Antwerpen',
    description:
      'Een minimalistisch stijlvol design van creatief ontwerper Bart Vermeulen van architectenbureau N° by Inside Insight.',
    coverUrl: '/images/project1/part2/foto1.jpg',
    parts: [
      { id: 'part1', title: 'Eerste Deel', folder: 'images/project1/part1' },
      { id: 'part2', title: 'Tweede Deel', folder: 'images/project1/part2' },
      { id: 'part3', title: 'Derde Deel', folder: 'images/project1/part3' },
    ],
  },
  {
    id: 'project2',
    title: 'Coming soon',
    year: '',
    location: '',
    description: '',
    // No cover yet: the list shows it as "binnenkort" instead of a link
    coverUrl: '',
    parts: [{ id: 'part1', title: 'Deel 1', folder: 'images/project2/part1' }],
  },
  {
    id: 'project3',
    title: 'Coming soon',
    year: '',
    location: '',
    description: '',
    coverUrl: '',
    parts: [{ id: 'part1', title: 'Deel 1', folder: 'images/project3/part1' }],
  },
];

const useLocalOnly = () => process.env.NEXT_PUBLIC_FORCE_LOCAL_PROJECTS === '1';

function firestore() {
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  return getFirestore(app);
}

/** All projects, in admin order. Cached per request. */
export const getProjects = cache(async (): Promise<Project[]> => {
  if (useLocalOnly()) return FALLBACK_PROJECTS;
  try {
    const snap = await getDocs(query(collection(firestore(), 'projects'), orderBy('order')));
    if (snap.empty) return FALLBACK_PROJECTS;
    return snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<Project, 'id'>) }));
  } catch (err) {
    console.error('Projecten laden mislukt, lokale projecten gebruikt:', err);
    return FALLBACK_PROJECTS;
  }
});

export const getProject = cache(async (id: string): Promise<Project | null> => {
  const projects = await getProjects();
  return projects.find((p) => p.id === id) ?? null;
});

async function readLocalFolder(folder: string, partId: string): Promise<Photo[]> {
  const dir = path.join(process.cwd(), 'public', folder);
  let files: string[];
  try {
    files = await fs.readdir(dir);
  } catch {
    return [];
  }
  const numbered = files
    .map((f) => ({ f, n: Number(/^foto(\d+)\.jpe?g$/i.exec(f)?.[1]) }))
    .filter((x) => Number.isFinite(x.n))
    .sort((a, b) => a.n - b.n);

  return Promise.all(
    numbered.map(async ({ f }, i) => {
      let size: { width: number; height: number } | null = null;
      try {
        const handle = await fs.open(path.join(dir, f), 'r');
        const { buffer, bytesRead } = await handle.read(Buffer.alloc(256 * 1024), 0, 256 * 1024, 0);
        await handle.close();
        size = readImageSize(buffer.subarray(0, bytesRead));
      } catch {
        // size stays unknown; the layout copes without it
      }
      return {
        id: `${partId}-${f}`,
        url: `/${folder}/${f}`,
        partId,
        order: i,
        name: f,
        ...(size ?? {}),
      };
    })
  );
}

/** All photos of a project, from Firestore or the parts' local folders. */
export const getProjectPhotos = cache(async (project: Project): Promise<Photo[]> => {
  let photos: Photo[] = [];
  if (!useLocalOnly()) {
    try {
      const snap = await getDocs(
        query(collection(firestore(), `projects/${project.id}/photos`), orderBy('order'))
      );
      photos = snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<Photo, 'id'>) }));
    } catch (err) {
      console.error(`Foto's laden mislukt voor ${project.id}:`, err);
    }
  }

  // Parts without Firestore photos fall back to their local folder
  const local = await Promise.all(
    project.parts
      .filter((part) => part.folder && !photos.some((p) => p.partId === part.id))
      .map((part) => readLocalFolder(part.folder!, part.id))
  );
  return [...photos, ...local.flat()];
});
