import { ObjectId, type Document, type WithId } from "mongodb";
import getClientPromise from "@/lib/mongodb";

export type ContactMessage = {
	id: string;
	name: string;
	email: string;
	message: string;
	createdAt: Date | null;
	read: boolean;
};

type NewMessage = { name: string; email: string; message: string };

async function collection() {
	const client = await getClientPromise();
	return client.db(process.env.MONGODB_DB_NAME).collection("messages");
}

// Older documents were saved as the whole zod safeParse result, i.e.
// { success, data: { name, email, message } }, with no timestamp. Read both
// shapes; for old ones the ObjectId still tells us when they arrived.
function toMessage(doc: WithId<Document>): ContactMessage {
	const fields = (doc.data ?? doc) as Partial<NewMessage>;
	const createdAt =
		doc.createdAt instanceof Date ? doc.createdAt : doc._id.getTimestamp();
	return {
		id: doc._id.toHexString(),
		name: String(fields.name ?? ""),
		email: String(fields.email ?? ""),
		message: String(fields.message ?? ""),
		createdAt,
		read: doc.read === true,
	};
}

export async function insertMessage(msg: NewMessage): Promise<void> {
	const col = await collection();
	await col.insertOne({ ...msg, createdAt: new Date(), read: false });
}

export async function listMessages(): Promise<ContactMessage[]> {
	const col = await collection();
	const docs = await col.find().sort({ _id: -1 }).limit(500).toArray();
	return docs.map(toMessage);
}

function parseId(id: string): ObjectId {
	if (!ObjectId.isValid(id)) throw new Error("Invalid message id.");
	return new ObjectId(id);
}

export async function setMessageRead(id: string, read: boolean): Promise<void> {
	const col = await collection();
	await col.updateOne({ _id: parseId(id) }, { $set: { read } });
}

export async function deleteMessage(id: string): Promise<void> {
	const col = await collection();
	await col.deleteOne({ _id: parseId(id) });
}
