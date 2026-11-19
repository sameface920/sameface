import { ImageResponse } from "next/og";
import { getBlogPost, getAllBlogSlugs } from "@/data/blogPosts";

export async function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

export async function generateImageMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) {
    return { title: "SameFace AI Blog", description: "AI Cartoon Studio Guides" };
  }
  return {
    title: post.title,
    description: post.description,
  };
}

export default async function BlogPostOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    return new ImageResponse(
      (
        <div style={{
          width: 1200,
          height: 630,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 100%)',
          color: 'white',
          fontFamily: 'system-ui, sans-serif',
          padding: 80,
        }}>
          <div style={{ fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: 1.1 }}>
            SameFace AI
          </div>
          <div style={{ fontSize: 24, marginTop: 20, opacity: 0.7, textAlign: 'center' }}>
            AI Cartoon Studio & Creator Guides
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }

  const categoryColors: Record<string, string> = {
    "Faceless YouTube": "#ec4899",
    "Regional Languages": "#f97316",
    "AI Animation": "#8b5cf6",
    "Monetization": "#22c55e",
    "YouTube Automation": "#3b82f6",
    "Creator Guides": "#eab308",
  };

  const categoryColor = categoryColors[post.category] || "#8b5cf6";

  return new ImageResponse(
    (
      <div style={{
        width: 1200,
        height: 630,
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 50%, #0f0a1a 100%)',
        color: 'white',
        fontFamily: 'system-ui, sans-serif',
        padding: 80,
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background accent shapes */}
        <div style={{
          position: 'absolute',
          top: -100,
          right: -100,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${categoryColor}33 0%, transparent 70%)`,
        }} />
        <div style={{
          position: 'absolute',
          bottom: -150,
          left: -150,
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, #8b5cf633 0%, transparent 70%)',
        }} />

        {/* Top brand */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 32,
        }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
          }}>
            🎭
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: -0.5 }}>SameFace AI</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#eab308', textTransform: 'uppercase', letterSpacing: 2 }}>
              Creator Guides
            </div>
          </div>
        </div>

        {/* Category badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 16px',
          borderRadius: 9999,
          background: `${categoryColor}22`,
          border: `1px solid ${categoryColor}66`,
          marginBottom: 24,
          width: 'fit-content',
        }}>
          <span style={{ fontSize: 18 }}>{post.emoji}</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: categoryColor, textTransform: 'uppercase', letterSpacing: 1 }}>
            {post.category}
          </span>
        </div>

        {/* Title */}
        <div style={{
          fontSize: 44,
          fontWeight: 900,
          lineHeight: 1.1,
          maxWidth: 900,
          marginBottom: 20,
          letterSpacing: -1,
        }}>
          {post.title}
        </div>

        {/* Description */}
        <div style={{
          fontSize: 20,
          lineHeight: 1.5,
          maxWidth: 800,
          opacity: 0.8,
          marginBottom: 32,
        }}>
          {post.description}
        </div>

        {/* Bottom meta */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          flexWrap: 'wrap',
          marginTop: 'auto',
          paddingTop: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, opacity: 0.7 }}>
            <span>⏱</span>
            <span>{post.readTime}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, opacity: 0.7 }}>
            <span>📅</span>
            <span>{post.date}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, opacity: 0.7 }}>
            <span>🔑</span>
            <span>{post.keyTakeaways.length} Key Takeaways</span>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          position: 'absolute',
          bottom: 40,
          right: 80,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 14,
          opacity: 0.5,
        }}>
          <span>sameface.in/blog/{slug}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}