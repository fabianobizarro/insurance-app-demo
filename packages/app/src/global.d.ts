declare module "cloudflare:workers" {
	export function getPlatformProxy<
		T extends CloudflareBindings = CloudflareBindings,
	>(): Promise<{
		env: T;
	}>;
}
