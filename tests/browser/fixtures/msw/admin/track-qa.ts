import { http, HttpResponse } from 'msw';

let tracks = [
  { trackId: 11, trackName: 'QA A' },
  { trackId: 12, trackName: 'QA B' },
];
const thumbnails = new Map<string, File>();
const thumbnailPath = '/api/contests/1/tracks/:id/thumbnail';
const duplicateName = () => HttpResponse.json({ message: '이미 사용 중인 분과 이름이에요.' }, { status: 409 });
export const handlers = [
  http.get(thumbnailPath, ({ params }) => {
    const thumbnail = thumbnails.get(String(params.id));
    return thumbnail
      ? new HttpResponse(thumbnail, { headers: { 'Content-Type': thumbnail.type } })
      : new HttpResponse(null, { status: 404 });
  }),
  http.post(thumbnailPath, async ({ request, params }) => {
    const file = (await request.formData()).get('image');
    if (!(file instanceof File)) return new HttpResponse(null, { status: 400 });
    thumbnails.set(String(params.id), file);
    return new HttpResponse(null, { status: 201 });
  }),
  http.delete(thumbnailPath, ({ params }) => {
    thumbnails.delete(String(params.id));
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
    if (tracks.some((track) => track.trackName === trackName)) return duplicateName();
    tracks.push({ trackId: 13, trackName });
    return new HttpResponse(null, { status: 201 });
  }),
  http.patch('/api/contests/1/tracks/:id', async ({ params, request }) => {
    const track = tracks.find((item) => item.trackId === Number(params.id));
    if (!track) return new HttpResponse(null, { status: 404 });
    const { trackName } = (await request.json()) as { trackName: string };
    if (tracks.some((item) => item !== track && item.trackName === trackName)) return duplicateName();
    track.trackName = trackName;
    return new HttpResponse(null, { status: 204 });
  }),
];
