import type { Post } from "../../domain/entity/post.entity";

/** Turns Ghost's RSS into posts. It reads only the tags that Ghost writes for each article. */
export function toPosts(feed: string): Post[] {
  return feed.split("<item>").slice(1).map(toPost);
}

function toPost(item: string): Post {
  return {
    title: textOf(item, "title"),
    href: textOf(item, "link"),
    author: textOf(item, "dc:creator"),
    topic: textOf(item, "category"),
    photo: resized(item.match(/<media:content url="([^"]+)"/)?.[1] ?? ""),
  };
}

/** Text of the first `<tag>` of the article, without its CDATA wrapper. */
function textOf(item: string, tag: string): string {
  const match = item.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?(.*?)(?:\\]\\]>)?</${tag}>`, "s"));
  return match?.[1] ?? "";
}

/** Ghost serves any uploaded image at other sizes: this asks for 1000px of WebP. */
function resized(photo: string): string {
  return photo.replace("/content/images/", "/content/images/size/w1000/format/webp/");
}
