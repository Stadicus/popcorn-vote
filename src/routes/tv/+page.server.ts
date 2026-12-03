import type { PageServerLoad } from './$types';
import { nightStandings } from '#lib/server/game.ts';
import { tonightAbsent } from '#lib/server/tonight.ts';
import { latestEvent, winnerMovie } from '#lib/server/views.ts';

export const load: PageServerLoad = async ({ locals }) => {
	const absent = tonightAbsent(locals.db, locals.config.members);
	return {
		standings: nightStandings(locals.db, absent),
		winner: winnerMovie(locals.db),
		lastEvent: latestEvent(locals.db)
	};
};
