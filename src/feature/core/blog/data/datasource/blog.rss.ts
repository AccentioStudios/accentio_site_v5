const FEED_URL = "https://blog.accentiostudios.com/rss/";
/** For a build. Next drops the signal when it refreshes a page in the background. */
const TIMEOUT_MS = 8000;
/** The site asks the blog for new articles at most once an hour. */
const REFRESH_SECONDS = 3600;

/** The public RSS feed of the blog, which runs on Ghost. */
export class BlogRssDataSource {
  async getFeed(): Promise<string> {
    const response = await fetch(FEED_URL, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: REFRESH_SECONDS },
    });
    if (!response.ok) throw new Error(`The blog feed answered ${response.status}`);
    return response.text();
  }
}
