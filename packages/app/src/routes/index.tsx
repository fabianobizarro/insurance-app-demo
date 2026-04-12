import { createFileRoute } from "@tanstack/react-router";
import { Shield } from "lucide-react";
import { PolicyTable } from "@/lib/PolicyTable";
import { useQueryPolicies } from "@/queries/useQueryPolicies";

export const Route = createFileRoute("/")({ component: App });

function App() {
	const { data: policies, isLoading, error } = useQueryPolicies();

	return (
		<div className="container mx-auto py-8">
			<div className="flex items-center gap-2 mb-6">
				<Shield className="h-8 w-8 text-primary" />
				<h1 className="text-3xl font-bold">Insurance Policies</h1>
			</div>
			<PolicyTable
				policies={policies ?? []}
				isLoading={isLoading}
				error={error}
			/>
		</div>
	);
}
