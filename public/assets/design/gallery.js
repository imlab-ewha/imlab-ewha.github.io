function setupGallery(gallery) {
  if (!gallery || !window.HTMLDialogElement) return;

  const viewer = document.createElement('dialog');
  viewer.className = 'photo-viewer';
  viewer.setAttribute('aria-labelledby', 'photo-title');
  viewer.innerHTML = `
    <p class="photo-title" id="photo-title"></p>
    <button class="photo-close" type="button" aria-label="Close gallery" autofocus></button>
    <button class="photo-prev" type="button" aria-label="Previous photo"></button>
    <button class="photo-next" type="button" aria-label="Next photo"></button>
    <p class="photo-position" aria-live="polite" aria-atomic="true"></p>`;
  document.body.append(viewer);
  const picture = new Image();
  const title = viewer.querySelector('.photo-title');
  const counter = viewer.querySelector('.photo-position');
  const previous = viewer.querySelector('.photo-prev');
  const next = viewer.querySelector('.photo-next');
  let photos = [];
  let current = 0;
  let touch;

  function show(index) {
    current = (index + photos.length) % photos.length;
    picture.alt = photos[current].getAttribute('aria-label');
    picture.src = photos[current].href;
    counter.textContent = (current + 1) + ' / ' + photos.length;
  }

  function open(event) {
    const link = event.target.closest('.album-mosaic a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const album = link.closest('.album');
    photos = Array.from(album.querySelectorAll('.album-mosaic a'));
    title.textContent = album.querySelector('h3').textContent;
    title.append(album.querySelector('.album-date').cloneNode(true));
    previous.hidden = next.hidden = photos.length === 1;
    show(photos.indexOf(link));
    viewer.append(picture);
    viewer.showModal();
  }

  function onKey(event) {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  }

  function endSwipe(event) {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy))) show(current + (dx < 0 ? 1 : -1));
  }

  gallery.addEventListener('click', open);
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  viewer.querySelector('.photo-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', onKey);
  viewer.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  viewer.addEventListener('touchend', endSwipe);
  viewer.addEventListener('close', () => picture.remove());
}

setupGallery(document.querySelector('#gallery'));
