import clsx from "clsx";
import { auth } from "@/auth";
import Container from "@/components/Container";
import AdminNav from "@/components/admin/AdminNav";
import { listMessages } from "@/lib/messages";
import { removeMessage, toggleMessageRead } from "./actions";

export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
	dateStyle: "medium",
	timeStyle: "short",
	timeZone: "Europe/London",
});

export default async function AdminMessagesPage() {
	// Page-level auth guard — the layout is not a security boundary.
	const session = await auth();
	if (!session?.user) return null;

	const messages = await listMessages();
	const unread = messages.filter((m) => !m.read).length;

	return (
		<Container>
			<div className="flex flex-col gap-6 py-8 font-openSans">
				<AdminNav active="messages" unread={unread} />
				<h1 className="text-2xl font-medium">Messages</h1>
				{messages.length === 0 ? (
					<p>No messages yet.</p>
				) : (
					<ul className="flex flex-col gap-4">
						{messages.map((m) => (
							<li
								key={m.id}
								className={clsx(
									"flex flex-col gap-2 rounded-lg border-2 p-4",
									m.read
										? "border-gray-200 opacity-70 dark:border-gray-700"
										: "border-terminal",
								)}
							>
								<div className="flex flex-wrap items-baseline justify-between gap-2">
									<div>
										<span className="font-medium">{m.name || "(no name)"}</span>{" "}
										<a
											href={`mailto:${m.email}`}
											className="text-sm hover:text-hoverColor"
										>
											{m.email}
										</a>
									</div>
									{m.createdAt && (
										<time
											dateTime={m.createdAt.toISOString()}
											className="text-sm opacity-70"
										>
											{dateFormat.format(m.createdAt)}
										</time>
									)}
								</div>
								<p className="whitespace-pre-wrap break-words">{m.message}</p>
								<div className="flex justify-end gap-4 text-sm">
									<form action={toggleMessageRead.bind(null, m.id, !m.read)}>
										<button type="submit" className="hover:text-hoverColor">
											{m.read ? "Mark unread" : "Mark read"}
										</button>
									</form>
									<form action={removeMessage.bind(null, m.id)}>
										<button type="submit" className="text-error">
											Delete
										</button>
									</form>
								</div>
							</li>
						))}
					</ul>
				)}
			</div>
		</Container>
	);
}
