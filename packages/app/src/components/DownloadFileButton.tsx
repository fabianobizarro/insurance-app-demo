import { useServerFn } from "@tanstack/react-start";
import { DownloadIcon } from "lucide-react";
import { fetchPolicyFile, type PolicyJson } from "@/utils/policies.functions";
import { Button } from "./ui/button";

export const DownloadFileButton = ({
	isPdfAvailable,
	policy,
}: {
	isPdfAvailable: boolean;
	policy: PolicyJson;
}) => {
	const getPdf = useServerFn(fetchPolicyFile);

	return (
		<Button
			onClick={async () => {
				if (!isPdfAvailable) return;
				try {
					const base64 = await getPdf({ data: { id: policy.id } });
					if (!base64) {
						console.error("No PDF found for policy:", policy.id);
						return;
					}
					// Convert base64 to blob
					const byteCharacters = atob(base64);
					const byteNumbers = new Array(byteCharacters.length);
					for (let i = 0; i < byteCharacters.length; i++) {
						byteNumbers[i] = byteCharacters.charCodeAt(i);
					}
					const byteArray = new Uint8Array(byteNumbers);
					const blob = new Blob([byteArray], {
						type: "application/pdf",
					});
					const url = URL.createObjectURL(blob);
					window.open(url, "_blank");
				} catch (error) {
					console.error("Failed to fetch PDF:", error);
				}
			}}
			className="cursor-pointer"
			variant={isPdfAvailable ? "default" : "secondary"}
			size="sm"
			disabled={!isPdfAvailable}
			title={isPdfAvailable ? "View generated PDF" : "PDF not yet available"}
		>
			<DownloadIcon />
			View PDF
		</Button>
	);
};
