import type { Policy } from "@insurance-app/data";

function formatCurrency(value: number | null): string {
    if (value === null) return "$0.00";
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(value);
}

function formatDate(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

function formatStatus(status: string): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
}

function markdownToHtml(markdown: string): string {
    if (!markdown) return "";

    let html = markdown;

    // Escape HTML to prevent XSS
    html = html
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    // Headings
    html = html.replace(/^######\s+(.+)$/gm, "<h6>$1</h6>");
    html = html.replace(/^#####\s+(.+)$/gm, "<h5>$1</h5>");
    html = html.replace(/^####\s+(.+)$/gm, "<h4>$1</h4>");
    html = html.replace(/^###\s+(.+)$/gm, "<h3>$1</h3>");
    html = html.replace(/^##\s+(.+)$/gm, "<h2>$1</h2>");
    html = html.replace(/^#\s+(.+)$/gm, "<h1>$1</h1>");

    // Bold and italic (must be done before processing other inline elements)
    html = html.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
    html = html.replace(/___(.+?)___/g, "<strong><em>$1</em></strong>");
    html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/__(.+?)__/g, "<strong>$1</strong>");
    html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");
    html = html.replace(/_(.+?)_/g, "<em>$1</em>");

    // Inline code
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

    // Links
    html = html.replace(
        /\[([^\]]+)\]\(([^)]+)\)/g,
        '<a href="$2" target="_blank">$1</a>',
    );

    // Horizontal rules
    html = html.replace(/^(---|\*\*\*|___)\s*$/gm, "<hr />");

    // Unordered lists
    html = html.replace(/^\s*[-*+]\s+(.+)$/gm, "<li>$1</li>");
    html = html.replace(/(<li>.*<\/li>\n?)+/g, "<ul>$&</ul>");

    // Ordered lists
    html = html.replace(/^\s*\d+\.\s+(.+)$/gm, "<oli>$1</oli>");
    html = html.replace(/(<oli>.*<\/oli>\n?)+/g, (match) => {
        return `<ol>${match.replace(/<\/?oli>/g, (tag) => tag.replace("oli", "li"))}</ol>`;
    });

    // Blockquotes
    html = html.replace(/^&gt;\s+(.+)$/gm, "<blockquote>$1</blockquote>");
    html = html.replace(
        /(<blockquote>.*<\/blockquote>\n?)+/g,
        (match) => {
            const content = match
                .replace(/<\/?blockquote>/g, "")
                .trim()
                .replace(/\n/g, "<br />");
            return `<blockquote>${content}</blockquote>`;
        },
    );

    // Paragraphs - wrap remaining text lines that aren't already wrapped
    const lines = html.split("\n");
    const result: string[] = [];
    let inParagraph = false;

    for (const line of lines) {
        const trimmed = line.trim();
        const isBlockElement =
            trimmed.startsWith("<h") ||
            trimmed.startsWith("<ul") ||
            trimmed.startsWith("<ol") ||
            trimmed.startsWith("<li") ||
            trimmed.startsWith("<blockquote") ||
            trimmed.startsWith("<hr") ||
            trimmed.startsWith("</") ||
            trimmed === "";

        if (trimmed === "") {
            if (inParagraph) {
                result.push("</p>");
                inParagraph = false;
            }
            result.push("");
        } else if (isBlockElement) {
            if (inParagraph) {
                result.push("</p>");
                inParagraph = false;
            }
            result.push(line);
        } else {
            if (!inParagraph) {
                result.push("<p>");
                inParagraph = true;
            } else {
                result.push("<br />");
            }
            result.push(trimmed);
        }
    }

    if (inParagraph) {
        result.push("</p>");
    }

    return result.join("\n");
}

export function renderPolicyDocument(policy: Policy): string {
    const data = policy.toJson();
    const insured = data.insured;
    const coverages = data.coverages;

    const coverageRows = coverages
        .map(
            (c) => `
                    <tr>
                        <td>${c.name}</td>
                        <td class="amount">${formatCurrency(c.insuredAmount)}</td>
                    </tr>`,
        )
        .join("");

    const address = insured
        ? [insured.address.line1, insured.address.line2]
              .filter(Boolean)
              .join(", ")
        : "N/A";

    const riskAnalysis = markdownToHtml(data.riskAnalysis || "No risk analysis available.");

    return `<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Policy Document</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            body {
                font-family: Arial, sans-serif;
                font-size: 11px;
                line-height: 1.4;
                color: #1a1a1a;
                padding: 40px;
                max-width: 800px;
                margin: 0 auto;
            }
            .header {
                text-align: center;
                border-bottom: 2px solid #1a365d;
                padding-bottom: 20px;
                margin-bottom: 30px;
            }
            .header h1 {
                font-size: 24px;
                color: #1a365d;
                margin-bottom: 5px;
            }
            .header .subtitle {
                font-size: 12px;
                color: #666;
            }
            .section {
                margin-bottom: 25px;
            }
            .section-title {
                font-size: 14px;
                font-weight: bold;
                color: #1a365d;
                border-bottom: 1px solid #ddd;
                padding-bottom: 5px;
                margin-bottom: 10px;
            }
            .info-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
            }
            .info-item {
                display: flex;
                gap: 5px;
            }
            .info-label {
                font-weight: bold;
                color: #555;
            }
            .info-value {
                color: #1a1a1a;
            }
            .coverages-table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 10px;
            }
            .coverages-table th,
            .coverages-table td {
                border: 1px solid #ddd;
                padding: 8px;
                text-align: left;
            }
            .coverages-table th {
                background-color: #f5f5f5;
                font-weight: bold;
                color: #1a365d;
            }
            .coverages-table tr:nth-child(even) {
                background-color: #fafafa;
            }
            .amount {
                text-align: right;
                font-family: monospace;
            }
            .premiums-box {
                background-color: #f8f9fa;
                border: 1px solid #e9ecef;
                padding: 15px;
                border-radius: 4px;
            }
            .premium-row {
                display: flex;
                justify-content: space-between;
                padding: 5px 0;
            }
            .premium-row.total {
                border-top: 2px solid #1a365d;
                margin-top: 10px;
                padding-top: 10px;
                font-weight: bold;
                font-size: 14px;
            }
            .status-badge {
                display: inline-block;
                padding: 3px 10px;
                background-color: #e6f3ff;
                color: #1a365d;
                border-radius: 12px;
                font-size: 10px;
                text-transform: uppercase;
            }
            .risk-text {
                text-align: justify;
                line-height: 1.6;
            }
            .risk-text h1,
            .risk-text h2,
            .risk-text h3,
            .risk-text h4,
            .risk-text h5,
            .risk-text h6 {
                margin-top: 10px;
                margin-bottom: 5px;
                color: #1a365d;
            }
            .risk-text h1 { font-size: 16px; }
            .risk-text h2 { font-size: 14px; }
            .risk-text h3 { font-size: 13px; }
            .risk-text h4 { font-size: 12px; }
            .risk-text h5, .risk-text h6 { font-size: 11px; }
            .risk-text p {
                margin-bottom: 8px;
            }
            .risk-text ul,
            .risk-text ol {
                margin-left: 20px;
                margin-bottom: 8px;
            }
            .risk-text li {
                margin-bottom: 3px;
            }
            .risk-text blockquote {
                border-left: 3px solid #1a365d;
                padding-left: 10px;
                margin: 10px 0;
                color: #555;
                font-style: italic;
            }
            .risk-text code {
                background-color: #f5f5f5;
                padding: 2px 4px;
                border-radius: 3px;
                font-family: monospace;
                font-size: 10px;
            }
            .risk-text a {
                color: #1a365d;
                text-decoration: underline;
            }
            .risk-text hr {
                border: none;
                border-top: 1px solid #ddd;
                margin: 10px 0;
            }
            .footer {
                margin-top: 40px;
                padding-top: 20px;
                border-top: 1px solid #ddd;
                font-size: 9px;
                color: #888;
                text-align: center;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Insurance Policy</h1>
            <p class="subtitle">Policy Document</p>
        </div>

        <div class="section">
            <div class="section-title">Policy Information</div>
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Policy ID:</span>
                    <span class="info-value">${data.id}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Status:</span>
                    <span class="info-value"><span class="status-badge">${formatStatus(data.status)}</span></span>
                </div>
                <div class="info-item">
                    <span class="info-label">Start Date:</span>
                    <span class="info-value">${formatDate(data.startDate)}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">End Date:</span>
                    <span class="info-value">${formatDate(data.endDate)}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Created:</span>
                    <span class="info-value">${formatDate(data.createdAt)}</span>
                </div>
            </div>
        </div>

        <div class="section">
            <div class="section-title">Insured Information</div>
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Name:</span>
                    <span class="info-value">${insured ? `${insured.firstName} ${insured.lastName}` : "N/A"}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Document:</span>
                    <span class="info-value">${insured?.document ?? "N/A"}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Birth Date:</span>
                    <span class="info-value">${insured ? formatDate(insured.birthDate) : "N/A"}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Phone:</span>
                    <span class="info-value">${insured?.phone ?? "N/A"}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Email:</span>
                    <span class="info-value">${insured?.email ?? "N/A"}</span>
                </div>
                <div class="info-item" style="grid-column: 1 / -1;">
                    <span class="info-label">Address:</span>
                    <span class="info-value">${address}</span>
                </div>
            </div>
        </div>

        <div class="section">
            <div class="section-title">Coverages</div>
            <table class="coverages-table">
                <thead>
                    <tr>
                        <th style="width: 60%;">Coverage</th>
                        <th style="width: 40%;">Insured Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${coverageRows}
                </tbody>
            </table>
        </div>

        <div class="section">
            <div class="section-title">Risk Analysis</div>
            <div class="risk-text">${riskAnalysis}</div>
        </div>

        <div class="section">
            <div class="section-title">Premium Summary</div>
            <div class="premiums-box">
                <div class="premium-row">
                    <span>Risk Premium</span>
                    <span>${formatCurrency(data.riskPremium)}</span>
                </div>
                <div class="premium-row">
                    <span>Commercial Premium</span>
                    <span>${formatCurrency(data.commercialPremium)}</span>
                </div>
                <div class="premium-row">
                    <span>Gross Premium</span>
                    <span>${formatCurrency(data.grossPremium)}</span>
                </div>
                <div class="premium-row total">
                    <span>Total Premium</span>
                    <span>${formatCurrency(data.premium)}</span>
                </div>
            </div>
        </div>

        <div class="footer">
            <p>This is a computer-generated document. No signature is required.</p>
            <p>Policy ID: ${data.id} | Generated: ${formatDate(data.createdAt)}</p>
        </div>
    </body>
</html>`;
}
