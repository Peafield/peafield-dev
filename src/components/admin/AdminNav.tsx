import Link from "next/link";
import clsx from "clsx";

type Props = { active: "notes" | "messages"; unread?: number };

export default function AdminNav({ active, unread }: Props) {
	const linkClass = (name: Props["active"]) =>
		clsx(
			"hover:text-hoverColor",
			active === name && "underline underline-offset-4",
		);
	return (
		<nav className="flex gap-4 font-openSans text-sm">
			<Link href="/admin" className={linkClass("notes")}>
				Notes
			</Link>
			<Link href="/admin/messages" className={linkClass("messages")}>
				Messages{unread ? ` (${unread} unread)` : ""}
			</Link>
		</nav>
	);
}
