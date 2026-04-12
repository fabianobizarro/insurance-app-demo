import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import type { PolicyJson } from "@/utils/policies.functions";

export const formatCurrency = (value: number) =>
	new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
	}).format(value);

interface PolicyDetailsDialogProps {
	policy: PolicyJson | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function PolicyDetailsDialog({
	policy,
	open,
	onOpenChange,
}: PolicyDetailsDialogProps) {
	if (!policy) return null;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto scroll-auto">
				<DialogHeader>
					<DialogTitle>Policy Details</DialogTitle>
					<DialogDescription>
						Detailed information for policy {policy.id}
					</DialogDescription>
				</DialogHeader>
				<div className="grid gap-4 py-4">
					<div className="grid grid-cols-2 gap-4">
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Policy ID
							</h4>
							<p className="font-mono text-sm">{policy.id}</p>
						</div>
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Status
							</h4>
							<span
								className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
									policy.status === "done"
										? "bg-green-100 text-green-800"
										: policy.status === "processsing"
											? "bg-yellow-100 text-yellow-800"
											: "bg-gray-100 text-gray-800"
								}`}
							>
								{policy.status}
							</span>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Start Date
							</h4>
							<p>{policy.startDate}</p>
						</div>
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								End Date
							</h4>
							<p>{policy.endDate}</p>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Created At
							</h4>
							<p>{policy.createdAt}</p>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Risk Premium
							</h4>
							<p>
								{policy.riskPremium !== null
									? formatCurrency(policy.riskPremium)
									: "-"}
							</p>
						</div>
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Commercial Premium
							</h4>
							<p>
								{policy.commercialPremium !== null
									? formatCurrency(policy.commercialPremium)
									: "-"}
							</p>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Gross Premium
							</h4>
							<p>
								{policy.grossPremium !== null
									? formatCurrency(policy.grossPremium)
									: "-"}
							</p>
						</div>
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Premium
							</h4>
							<p>
								{policy.premium !== null ? formatCurrency(policy.premium) : "-"}
							</p>
						</div>
					</div>

					{policy.riskAnalysis && (
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Risk Analysis
							</h4>
							<div className="text-sm prose prose-sm max-w-none">
								<ReactMarkdown>{policy.riskAnalysis}</ReactMarkdown>
							</div>
						</div>
					)}

					{policy.insured && (
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Insured Information
							</h4>
							<div className="grid grid-cols-2 gap-2 mt-2">
								<div>
									<p className="text-xs text-muted-foreground">Name</p>
									<p className="text-sm">
										{policy.insured.firstName} {policy.insured.lastName}
									</p>
								</div>
								<div>
									<p className="text-xs text-muted-foreground">Document</p>
									<p className="text-sm">{policy.insured.document}</p>
								</div>
								<div>
									<p className="text-xs text-muted-foreground">Birth Date</p>
									<p className="text-sm">{policy.insured.birthDate}</p>
								</div>
								<div>
									<p className="text-xs text-muted-foreground">Phone</p>
									<p className="text-sm">{policy.insured.phone}</p>
								</div>
								<div className="col-span-2">
									<p className="text-xs text-muted-foreground">Email</p>
									<p className="text-sm">
										{policy.insured.email.toLocaleLowerCase()}
									</p>
								</div>
								<div className="col-span-2">
									<p className="text-xs text-muted-foreground">Address</p>
									<p className="text-sm">
										{policy.insured.address.line1}
										{policy.insured.address.line2
											? `, ${policy.insured.address.line2}`
											: ""}
									</p>
								</div>
							</div>
						</div>
					)}

					{policy.coverages.length > 0 && (
						<div>
							<h4 className="text-sm font-medium text-muted-foreground">
								Coverages
							</h4>
							<div className="mt-2 space-y-2">
								{policy.coverages.map((coverage) => (
									<div key={coverage.id} className="border rounded p-2">
										<div className="grid grid-cols-2 gap-2">
											<div>
												<p className="text-xs text-muted-foreground">
													Coverage
												</p>
												<p className="text-sm">{coverage.name}</p>
											</div>
											<div>
												<p className="text-xs text-muted-foreground">
													Insured Amount
												</p>
												<p className="text-sm">
													{formatCurrency(coverage.insuredAmount)}
												</p>
											</div>
											{coverage.premium !== null && (
												<div>
													<p className="text-xs text-muted-foreground">
														Premium
													</p>
													<p className="text-sm">
														{formatCurrency(coverage.premium)}
													</p>
												</div>
											)}
										</div>
									</div>
								))}
							</div>
						</div>
					)}
				</div>
				<DialogFooter>
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						Close
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
