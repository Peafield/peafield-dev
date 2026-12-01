// Pure bot heuristics for the contact form, kept free of Next/Mongo imports so
// they are unit-testable with `bun test`.

/** Name of the hidden field real visitors never see or fill in. */
export const HONEYPOT_FIELD = "website";
/** Name of the hidden field holding when the form was rendered (ms epoch). */
export const STARTED_AT_FIELD = "startedAt";
/** Humans can't read the form and type a message faster than this. */
export const MIN_FILL_MS = 3000;

export type BotCheckInput = {
	honeypot: string | null | undefined;
	startedAt: string | null | undefined;
	now: number;
};

export type BotCheckResult =
	| { bot: false }
	| { bot: true; reason: "honeypot" | "too-fast" | "bad-timestamp" };

export function checkForBot({
	honeypot,
	startedAt,
	now,
}: BotCheckInput): BotCheckResult {
	if (honeypot && honeypot.trim() !== "") {
		return { bot: true, reason: "honeypot" };
	}
	const started = Number(startedAt);
	if (!startedAt || !Number.isFinite(started) || started > now) {
		return { bot: true, reason: "bad-timestamp" };
	}
	if (now - started < MIN_FILL_MS) {
		return { bot: true, reason: "too-fast" };
	}
	return { bot: false };
}
