import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { makeBlogRepository } from "@/bootstrap/di/blog.di";
import type { Post } from "@/feature/core/blog/domain/entity/post.entity";

/** Only a deployed site has a last good page to fall back on. */
const hasPreviousPage =
  process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD;

/**
 * Blog controller (server) — the newest articles, without the ones in `shownElsewhere`.
 *
 * When the blog fails, a deployed site throws: Next keeps serving the last good
 * page and tries again later. A build and the dev server go on without articles.
 */
export async function getLatestPosts(count: number, shownElsewhere: string[]): Promise<Post[]> {
  try {
    const posts = await makeBlogRepository().getPosts();
    return posts.filter((post) => !shownElsewhere.includes(post.href)).slice(0, count);
  } catch (error) {
    console.error("The home page could not read the blog", error);
    if (hasPreviousPage) throw error;
    return [];
  }
}
