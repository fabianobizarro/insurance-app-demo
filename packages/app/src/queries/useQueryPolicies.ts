import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { fetchPolicies } from "@/utils/policies.functions";

export const useQueryPolicies = () => {
	const f = useServerFn(fetchPolicies);
	return useQuery({
		queryKey: ["policies"],
		queryFn: async () => await f(),
	});
};
