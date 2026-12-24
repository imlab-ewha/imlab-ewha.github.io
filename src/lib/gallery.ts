import type { ImageMetadata } from 'astro';
import { z } from 'astro/zod';

const categories = {
  conferences: 'Conferences',
  'lab-activities': 'Lab Activities',
  events: 'Events',
};

const albumSchema = z.object({
  title: z.string().trim().min(1),
  category: z.enum(['lab-activities', 'conferences', 'events']),
  date: z.iso.date(),
  endDate: z.iso.date().optional(),
}).refine(album => !album.endDate || album.endDate >= album.date, 'Check the album date range');

// Each folder contains one album.json and its photos in display order.
const metadata = import.meta.glob('../assets/gallery/*/*/album.json', {
  eager: true, import: 'default',
});
const images = import.meta.glob<ImageMetadata>('../assets/gallery/*/*/*.{webp,jpg,jpeg,png}', {
  eager: true, import: 'default',
});

function readAlbum(path: string, data: unknown) {
  const folder = path.slice(0, path.lastIndexOf('/') + 1);
  const result = albumSchema.safeParse(data);
  if (!result.success) throw new Error(`${path}: ${result.error.message}`);

  const photos = Object.keys(images)
    .filter(file => file.startsWith(folder))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map(file => images[file]);
  if (!photos.length) throw new Error(`No photos in ${folder}`);
  return { ...result.data, photos };
}

export function getGalleryGroups() {
  const albums = Object.entries(metadata)
    .map(([path, data]) => readAlbum(path, data))
    .sort((a, b) => b.date.localeCompare(a.date));

  return Object.entries(categories).map(([key, label]) => ({
    key, label, entries: albums.filter(album => album.category === key),
  })).filter(group => group.entries.length);
}
