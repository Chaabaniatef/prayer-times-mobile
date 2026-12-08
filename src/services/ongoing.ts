import type { OngoingSegment } from './ongoingPlan';

/** Web et iOS : pas de notification permanente. Voir ongoing.android.ts. */
export const ongoingSupported = false;
export async function scheduleOngoing(_segments: OngoingSegment[], _texts: (s: OngoingSegment) => { title: string; body: string }): Promise<void> {}
export async function stopOngoing(): Promise<void> {}
