import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';

const categories = {
  conferences: 'Conferences',
  'lab-activities': 'Lab Activities',
  events: 'Events',
};

// Every photo under src/assets/gallery/, keyed by the path an album file uses (/assets/gallery/...).
const files = import.meta.glob<ImageMetadata>('../assets/gallery/**/*.{webp,jpg,jpeg,png,WEBP,JPG,JPEG,PNG}', {
  eager: true, import: 'default',
});
const photosByPath = new Map(Object.entries(files).map(([file, image]) => [file.replace('../assets/gallery/', '/assets/gallery/'), image]));

function resolvePhoto(album: string, path: string): ImageMetadata {
  const key = '/' + path.trim().replace(/^\/+/, '').replace(/^src\//, '');
  const image = photosByPath.get(key);
  if (!image) throw new Error(`src/content/gallery/${album}.yaml: photo not found: ${path} (expected a file under src/assets/gallery/)`);
  return image;
}

/** Albums grouped by category; within a category the most recent album comes first. */
export async function getGalleryGroups() {
  const albums = (await getCollection('gallery'))
    .map(({ id, data }) => ({ ...data, photos: data.photos.map((path) => resolvePhoto(id, path)) }))
    .sort((a, b) => b.date.localeCompare(a.date));

  return Object.entries(categories).map(([key, label]) => ({
    key, label, entries: albums.filter((album) => album.category === key),
  })).filter((group) => group.entries.length);
}
