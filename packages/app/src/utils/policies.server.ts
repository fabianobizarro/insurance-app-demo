"use server";
import { env } from "cloudflare:workers";
import { PolicyRepository } from "@insurance-app/data";
import { drizzle } from "drizzle-orm/d1";

export async function getAllPolicies() {
	const policyRepo = new PolicyRepository(drizzle(env.db));
	return await policyRepo.getAllPolicies();
}

export async function getPolicyFile(id: string): Promise<string | null> {
	let cachedFile = await env.kv.get(id);

	// Validate cached base64 if present
	if (cachedFile) {
		try {
			// Test decode to ensure it's valid base64
			atob(cachedFile);
		} catch {
			// Invalid base64, delete from cache and fetch fresh
			await env.kv.delete(id);
			cachedFile = null;
		}
	}

	if (!cachedFile) {
		const file = await env.bucket.get(`${id}.pdf`);
		if (file) {
			const arrayBuffer = await file.arrayBuffer();
			const base64 = arrayBufferToBase64(arrayBuffer);
			cachedFile = base64;
			await env.kv.put(id, cachedFile);
		}
	}

	return cachedFile;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
	const bytes = new Uint8Array(buffer);
	let binary = "";
	for (let i = 0; i < bytes.byteLength; i++) {
		binary += String.fromCharCode(bytes[i]);
	}
	return btoa(binary);
}
