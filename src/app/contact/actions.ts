"use server";

import { headers } from "next/headers";
import { insertMessage } from "@/lib/messages";
import { HONEYPOT_FIELD, STARTED_AT_FIELD, checkForBot } from "@/lib/spam";
import { TURNSTILE_RESPONSE_FIELD, verifyTurnstile } from "@/lib/turnstile";
import { contactFormSchema } from "@/types/contact";

export type SubmitContactFormState = {
	success?: boolean;
	formError?: string;
	values?: {
		name?: string;
		email?: string;
		message?: string;
	};
	errors?: {
		name?: string[];
		email?: string[];
		message?: string[];
	};
};

async function clientIp(): Promise<string | null> {
	const h = await headers();
	return (
		h.get("cf-connecting-ip") ??
		h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
		null
	);
}

export async function submitContactForm(
	_prevState: SubmitContactFormState,
	formData: FormData,
): Promise<SubmitContactFormState> {
	const formValues = {
		name: String(formData.get("name") ?? ""),
		email: String(formData.get("email") ?? ""),
		message: String(formData.get("message") ?? ""),
	};

	// 1. Cheap bot checks first. Pretend it worked so bots get no signal.
	const botCheck = checkForBot({
		honeypot: formData.get(HONEYPOT_FIELD) as string | null,
		startedAt: formData.get(STARTED_AT_FIELD) as string | null,
		now: Date.now(),
	});
	if (botCheck.bot) {
		console.warn(`Contact form: dropped submission (${botCheck.reason}).`);
		return { success: true };
	}

	// 2. Field validation.
	const { success, error, data } = contactFormSchema.safeParse(formValues);
	if (!success) {
		return { errors: error.flatten().fieldErrors, values: formValues };
	}

	// 3. Turnstile, verified server-side.
	const token = formData.get(TURNSTILE_RESPONSE_FIELD) as string | null;
	if (!(await verifyTurnstile(token, await clientIp()))) {
		return {
			values: formValues,
			formError: "Couldn't confirm you're human. Please try again.",
		};
	}

	// 4. Store it.
	try {
		await insertMessage(data);
	} catch (err) {
		console.error("Contact form: failed to save message:", err);
		return {
			values: formValues,
			formError: "Something went wrong sending that. Please try again.",
		};
	}

	return { success: true };
}
