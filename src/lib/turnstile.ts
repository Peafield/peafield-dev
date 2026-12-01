// Server-side verification of a Cloudflare Turnstile token.
// Docs: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export const TURNSTILE_RESPONSE_FIELD = "cf-turnstile-response";

export async function verifyTurnstile(
	token: string | null | undefined,
	remoteIp?: string | null,
): Promise<boolean> {
	const secret = process.env.TURNSTILE_SECRET_KEY;
	if (!secret) {
		// Fail closed in production so a missing env var can't silently turn the
		// check off; allow local dev to work without keys.
		if (process.env.NODE_ENV === "production") {
			console.error("TURNSTILE_SECRET_KEY is not set; rejecting submission.");
			return false;
		}
		return true;
	}
	if (!token) return false;

	const body = new URLSearchParams({ secret, response: token });
	if (remoteIp) body.set("remoteip", remoteIp);

	try {
		const res = await fetch(VERIFY_URL, { method: "POST", body });
		if (!res.ok) return false;
		const data = (await res.json()) as { success?: boolean };
		return data.success === true;
	} catch (error) {
		console.error("Turnstile verification request failed:", error);
		return false;
	}
}
