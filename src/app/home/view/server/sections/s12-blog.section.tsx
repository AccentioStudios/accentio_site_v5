import { AccentHeadline } from "../components/accent-headline";
import type { Post } from "@/feature/core/blog/domain/entity/post.entity";
import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** S12 · Blog — the newest articles. Without articles, the section keeps its link to the blog. */
export function S12Blog({ posts, blogUrl, copy }: { posts: Post[]; blogUrl: string; copy: HomeCopy["blog"] }) {
  return (
    <section data-slide className="sb-slide sb-blog sb-dim">
      <div className="sb-blog-intro">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/blog/accentio-blog.png" alt="Accentio Blog" width={309} height={42} className="sb-blog-logo" />
          <AccentHeadline headline={copy.headline} />
          <p className="sb-lead">{copy.lead}</p>
        </div>
        <a href={blogUrl} target="_blank" rel="noopener noreferrer" className="ex-btn ex-btn--outline ex-btn--lg ex-btn--pill">
          {copy.visit}
        </a>
      </div>
      {posts.length > 0 && (
        <ul className="sb-posts">
          {posts.map((post) => (
            <li key={post.href} className="sb-post">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {post.photo && <img src={post.photo} alt="" loading="lazy" className="sb-post-photo" />}
              <div>
                <h3 className="sb-post-title">
                  <a href={post.href} target="_blank" rel="noopener noreferrer" hrefLang="es" lang="es">{post.title}</a>
                </h3>
                <p className="sb-small">{post.author}, {post.topic}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
