import { describe, expect, test } from "bun:test";
import { MIN_FILL_MS, checkForBot } from "./spam";

const now = 1_700_000_000_000;
const human = String(now - MIN_FILL_MS - 1);

describe("checkForBot", () => {
	test("passes a human: empty honeypot, plausible fill time", () => {
		expect(checkForBot({ honeypot: "", startedAt: human, now })).toEqual({
			bot: false,
		});
	});

	test("flags a filled honeypot", () => {
		expect(
			checkForBot({ honeypot: "https://spam.example", startedAt: human, now }),
		).toEqual({ bot: true, reason: "honeypot" });
	});

	test("flags a form submitted too quickly", () => {
		expect(
			checkForBot({ honeypot: "", startedAt: String(now - 500), now }),
		).toEqual({ bot: true, reason: "too-fast" });
	});

	test("flags a missing, garbage or future timestamp", () => {
		for (const startedAt of [undefined, null, "", "abc", String(now + 10_000)]) {
			expect(checkForBot({ honeypot: "", startedAt, now })).toEqual({
				bot: true,
				reason: "bad-timestamp",
			});
		}
	});
});
