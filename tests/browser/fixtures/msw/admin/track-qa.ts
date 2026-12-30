import { http, HttpResponse } from 'msw';

let tracks = [
  { trackId: 11, trackName: 'QA A' },
  { trackId: 12, trackName: 'QA B' },
];
let thumbnail: File | null = null;
const thumbnailPath = '/api/contests/1/tracks/11/thumbnail';
export const handlers = [
  http.get(thumbnailPath, () =>
    thumbnail
      ? new HttpResponse(thumbnail, { headers: { 'Content-Type': thumbnail.type } })
      : new HttpResponse(null, { status: 404 }),
  ),
  http.post(thumbnailPath, async ({ request }) => {
    const file = (await request.formData()).get('image');
    if (!(file instanceof File)) return new HttpResponse(null, { status: 400 });
    thumbnail = file;
    return new HttpResponse(null, { status: 201 });
  }),
  http.delete(thumbnailPath, () => {
    thumbnail = null;
    return new HttpResponse(null, { status: 204 });
  }),
  http.get('/api/contests/1/tracks', () => HttpResponse.json(tracks)),
  http.delete('/api/contests/1/tracks/:id', ({ params }) => {
    if (params.id === '11') return HttpResponse.json({ message: '삭제 실패' }, { status: 500 });
    tracks = tracks.filter((t) => t.trackId !== Number(params.id));
    return new HttpResponse(null, { status: 204 });
  }),
  http.post('/api/contests/1/tracks', async ({ request }) => {
    const { trackName } = (await request.json()) as { trackName: string };
    tracks.push({ trackId: 13, trackName });
    return new HttpResponse(null, { status: 201 });
  }),
];
