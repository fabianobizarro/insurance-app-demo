import {
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	useReactTable,
} from "@tanstack/react-table";
import { EyeIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { DownloadFileButton } from "@/components/DownloadFileButton";
import { Button } from "@/components/ui/button";
import type { PolicyJson } from "@/utils/policies.functions";
import { formatCurrency, PolicyDetailsDialog } from "./PolicyDetailsDialog";

export function PolicyTable({ policies, isLoading, error }: PolicyTableProps) {
	const [selectedPolicy, setSelectedPolicy] = useState<PolicyJson | null>(null);
	const [dialogOpen, setDialogOpen] = useState(false);

	// Listen for custom event from the table cells
	useEffect(() => {
		const handleOpenDetails = (event: CustomEvent<PolicyJson>) => {
			setSelectedPolicy(event.detail);
			setDialogOpen(true);
		};
		window.addEventListener(
			"openPolicyDetails",
			handleOpenDetails as EventListener,
		);
		return () => {
			window.removeEventListener(
				"openPolicyDetails",
				handleOpenDetails as EventListener,
			);
		};
	}, []);

	const columns: ColumnDef<PolicyJson>[] = [
		{
			accessorKey: "id",
			header: "ID",
			cell: ({ row }) => (
				<div className="font-mono text-sm">{row.getValue("id")}</div>
			),
		},
		{
			accessorFn: (row) => row.insured?.firstName,
			header: "Insured",
		},
		{
			accessorKey: "startDate",
			header: "Start Date",
			cell: ({ row }) => row.getValue("startDate"),
		},
		{
			accessorKey: "endDate",
			header: "End Date",
			cell: ({ row }) => row.getValue("endDate"),
		},
		{
			accessorKey: "status",
			header: "Status",
			cell: ({ row }) => {
				const status = row.getValue("status") as PolicyJson["status"];
				return (
					<span
						className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
							status === "done"
								? "bg-green-100 text-green-800"
								: status === "processsing"
									? "bg-yellow-100 text-yellow-800"
									: "bg-gray-100 text-gray-800"
						}`}
					>
						{status}
					</span>
				);
			},
		},
		{
			accessorKey: "premium",
			header: "Premium ($)",
			cell: ({ row }) => {
				const value = row.getValue("premium") as number | null;
				return value !== null ? `${formatCurrency(value)}` : "-";
			},
		},
		{
			id: "actions",
			header: "Actions",
			cell: ({ row }) => {
				const policy = row.original;
				const isPdfAvailable = policy.status === "done";
				return (
					<div className="flex gap-2">
						<Button
							variant="outline"
							size="sm"
							onClick={() => {
								// This will be handled by the parent component
								// We'll use a custom event or state
								const event = new CustomEvent("openPolicyDetails", {
									detail: policy,
								});
								window.dispatchEvent(event);
							}}
						>
							<EyeIcon />
							View Details
						</Button>
						<DownloadFileButton
							policy={policy}
							isPdfAvailable={isPdfAvailable}
						/>
					</div>
				);
			},
		},
	];

	const table = useReactTable({
		data: policies,
		columns,
		getCoreRowModel: getCoreRowModel(),
	});

	if (isLoading) {
		return (
			<div className="flex items-center justify-center p-8">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
			</div>
		);
	}

	if (error) {
		return (
			<div className="p-8 text-red-500">
				Error loading policies: {error.message}
			</div>
		);
	}

	return (
		<>
			<div className="rounded-md border overflow-x-auto">
				<table className="w-full">
					<thead>
						{table.getHeaderGroups().map((headerGroup) => (
							<tr key={headerGroup.id} className="border-b bg-muted/50">
								{headerGroup.headers.map((header) => (
									<th
										key={header.id}
										className="h-12 px-4 text-left align-middle font-medium text-muted-foreground"
									>
										{header.isPlaceholder
											? null
											: flexRender(
													header.column.columnDef.header,
													header.getContext(),
												)}
									</th>
								))}
							</tr>
						))}
					</thead>
					<tbody>
						{table.getRowModel().rows.map((row) => (
							<tr
								key={row.id}
								className="border-b transition-colors hover:bg-muted/50"
							>
								{row.getVisibleCells().map((cell) => (
									<td key={cell.id} className="p-4 align-middle">
										{flexRender(cell.column.columnDef.cell, cell.getContext())}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>

			<PolicyDetailsDialog
				policy={selectedPolicy}
				open={dialogOpen}
				onOpenChange={setDialogOpen}
			/>
		</>
	);
}

interface PolicyTableProps {
	policies: PolicyJson[];
	isLoading?: boolean;
	error?: Error | null;
}
