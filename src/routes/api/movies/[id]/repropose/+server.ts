import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { handled, requirePerson } from '#lib/server/api.ts';
import { reproposeFromArchive } from '#lib/server/game.ts';

export const POST: RequestHandler = ({ params, locals }) =>
	handled(locals, async () => {
		const person = requirePerson(locals);
		const movieId = reproposeFromArchive(locals.db, locals.config, person, Number(params.id));
		return json({ ok: true, movieId });
	});
