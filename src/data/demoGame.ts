// The one game the homepage shows: the hero workspace, the clip list and
// present mode all read it, so a time or a colour changes in one place. Each
// clip's title and categories are `home.demo.clips` in the catalogs, in this order.

export interface DemoClip {
  /** The category colour, from the app's palette. */
  color: string;
  q: string;
  in: string;
  len: string;
  /** The clip present mode shows. */
  onScreen?: boolean;
}

/** "1:25:39" or "0:18" to seconds. */
export function toSeconds(clock: string): number {
  return clock.split(':').map(Number).reduce((total, part) => total * 60 + part, 0);
}

/** Seconds to "m:ss". */
export function formatLength(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

const clips: DemoClip[] = [
  { color: '#DF5D9F', q: 'Q1', in: '03:12', len: '0:24' },
  { color: '#B477AC', q: 'Q1', in: '07:48', len: '0:19' },
  { color: '#656392', q: 'Q2', in: '18:05', len: '0:31' },
  { color: '#1E5CF5', q: 'Q2', in: '24:40', len: '0:22', onScreen: true },
  { color: '#489A7B', q: 'Q2', in: '29:57', len: '0:14' },
  { color: '#0B7E8C', q: 'Q3', in: '34:10', len: '0:28' },
  { color: '#945665', q: 'Q3', in: '41:15', len: '0:26' },
  { color: '#E05E6B', q: 'Q3', in: '47:33', len: '0:12' },
  { color: '#9D810C', q: 'Q4', in: '1:12:20', len: '0:35' },
  { color: '#3593C9', q: 'Q4', in: '1:19:04', len: '0:41' },
];

export const demoGame = {
  title: 'SIMECQ vs Lobos, Sen. M',
  fileName: 'simecq-lobos-2026-11-22.mp4',
  duration: '1:25:39',
  /** The hero's clip in progress: marked in at 36:02, 18 seconds played since. */
  markIn: '36:02',
  markedSeconds: 18,
  clips,
};
