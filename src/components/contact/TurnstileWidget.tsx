"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";

type TurnstileApi = {
	render: (
		el: HTMLElement,
		opts: { sitekey: string; theme?: "auto" | "light" | "dark" },
	) => string;
	reset: (widgetId: string) => void;
	remove: (widgetId: string) => void;
};

declare global {
	interface Window {
		turnstile?: TurnstileApi;
	}
}

type Props = {
	siteKey: string;
	/** Change this to get a fresh token (tokens are single-use). */
	resetKey: unknown;
};

// Explicit rendering, so the widget also appears after client-side navigation
// (implicit rendering only scans the page once when the script first loads).
// Turnstile adds a hidden `cf-turnstile-response` input to the enclosing form.
export default function TurnstileWidget({ siteKey, resetKey }: Props) {
	const container = useRef<HTMLDivElement>(null);
	const widgetId = useRef<string | null>(null);

	const renderWidget = useCallback(() => {
		if (!window.turnstile || !container.current || widgetId.current) return;
		widgetId.current = window.turnstile.render(container.current, {
			sitekey: siteKey,
			theme: "auto",
		});
	}, [siteKey]);

	// Script already loaded by an earlier visit to this page.
	useEffect(() => {
		renderWidget();
		return () => {
			if (widgetId.current && window.turnstile) {
				window.turnstile.remove(widgetId.current);
				widgetId.current = null;
			}
		};
	}, [renderWidget]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: resetKey is the trigger
	useEffect(() => {
		if (widgetId.current && window.turnstile) {
			window.turnstile.reset(widgetId.current);
		}
	}, [resetKey]);

	return (
		<>
			<Script
				src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
				strategy="afterInteractive"
				onReady={renderWidget}
			/>
			<div ref={container} />
		</>
	);
}
