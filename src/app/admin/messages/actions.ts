"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { deleteMessage, setMessageRead } from "@/lib/messages";

async function requireAdmin() {
	const session = await auth();
	if (!session?.user) throw new Error("Unauthorized");
}

export async function toggleMessageRead(
	id: string,
	read: boolean,
): Promise<void> {
	await requireAdmin();
	await setMessageRead(id, read);
	revalidatePath("/admin/messages");
}

export async function removeMessage(id: string): Promise<void> {
	await requireAdmin();
	await deleteMessage(id);
	revalidatePath("/admin/messages");
}
