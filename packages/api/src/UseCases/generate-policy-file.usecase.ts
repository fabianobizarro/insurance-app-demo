import puppeteer from "@cloudflare/puppeteer";
import type { Policy } from "@insurance-app/data";
import { renderPolicyDocument } from "../templates/policy-document";
import type { UseCase } from "./usecase";

type FileResponse = Pick<
    R2Object,
    "key" | "httpEtag" | "etag" | "size" | "version"
> | null;

export class GeneratePolicyFileUseCase
    implements UseCase<Policy, FileResponse>
{
    constructor(
        private readonly bucket: R2Bucket,
        private readonly browser: Fetcher,
    ) {}

    public async execute(policy: Policy): Promise<FileResponse> {
        const browser = await puppeteer.launch(this.browser);
        const page = await browser.newPage();

        const document = renderPolicyDocument(policy);

        await page.setContent(document, { waitUntil: "networkidle0" });

        const pdf = await page.pdf({ printBackground: true });

        await browser.close();

        const fileResult = await this.bucket.put(
            `${policy.id.toString()}.pdf`,
            pdf,
        );

        return fileResult
            ? {
                  key: fileResult?.key,
                  httpEtag: fileResult?.httpEtag,
                  etag: fileResult?.etag,
                  size: fileResult?.size,
                  version: fileResult?.version,
              }
            : null;
    }
}
