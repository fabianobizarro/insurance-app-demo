import { Policy } from "@insurance-app/data";
import { UseCase } from "./usecase";
import puppeteer from "@cloudflare/puppeteer";

type FileResponse = {
  fileResult: R2Object | null
}

export class GeneratePolicyFileUseCase implements UseCase<Policy, FileResponse> {

  constructor(private readonly bucket: R2Bucket, private readonly browser: Fetcher) { }

  public async execute(policy: Policy): Promise<FileResponse> {

    const browser = await puppeteer.launch(this.browser);
    const page = await browser.newPage();


    const document = `
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Hi</title>
      </head>
      <body>
      <h1>Hello There!</h1>
      </body>
      </html>`;

    await page.setContent(document);

    const pdf = await page.pdf({ printBackground: true });

    await browser.close();

    const fileResult = await this.bucket.put(policy.id.toString(), pdf);

    return {
      fileResult
    };
  }
}
