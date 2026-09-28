// Template library data — mirrors the demo's "Template Library" plus a Rednote (小红书) category.
// `kind` drives the structure the local copywriting engine uses.
export const CATEGORIES = [
  { id: 'marketing', name: 'Marketing', icon: 'campaign' },
  { id: 'content', name: 'Content Creator', icon: 'draw' },
  { id: 'ecommerce', name: 'Ecommerce', icon: 'shopping_bag' },
  { id: 'rednote', name: 'Rednote 小红书', icon: 'favorite' }
]

export const TEMPLATES = [
  // ── Marketing ────────────────────────────────────────────────
  {
    id: 'email-sequence',
    category: 'marketing',
    icon: 'mail',
    name: 'Email Sequence',
    description: 'A 5-part drip campaign designed to convert new leads into paying customers.',
    tags: ['Sales', 'B2B'],
    kind: 'email_sequence',
    typeLabel: 'Email Sequence',
    samplePrompt: 'A welcome email sequence for a productivity app, targeting busy startup founders'
  },
  {
    id: 'facebook-ad-copy',
    category: 'marketing',
    icon: 'ad',
    name: 'Facebook Ad Copy',
    description: 'High-converting ad variations testing different hooks and pain points.',
    tags: ['Social', 'DTC'],
    kind: 'ad_copy',
    typeLabel: 'Ad Copy',
    samplePrompt: 'Facebook ads for an eco-friendly cleaning starter kit, targeting young renters'
  },
  {
    id: 'landing-page-hero',
    category: 'marketing',
    icon: 'description',
    name: 'Landing Page Hero',
    description: 'Compelling H1, subheadline, and CTA combinations for immediate impact.',
    tags: ['Web'],
    kind: 'landing_hero',
    typeLabel: 'Landing Page Copy',
    samplePrompt: 'A landing page for an AI-powered meeting notes tool, targeting sales teams'
  },

  // ── Content Creator ──────────────────────────────────────────
  {
    id: 'blog-post-outline',
    category: 'content',
    icon: 'article',
    name: 'Blog Post Outline',
    description: 'SEO-optimized structure with H2s, H3s, and targeted keywords included.',
    tags: ['SEO', 'Long-form'],
    kind: 'blog_outline',
    typeLabel: 'Blog Post',
    samplePrompt: 'A blog post about building a morning routine that actually sticks'
  },
  {
    id: 'youtube-script',
    category: 'content',
    icon: 'movie',
    name: 'YouTube Script',
    description: 'Engaging intro hook, structured body content, and strong call to action.',
    tags: ['Video'],
    kind: 'youtube_script',
    typeLabel: 'YouTube Script',
    samplePrompt: 'A YouTube video about five desk setup upgrades under $50'
  },

  // ── Ecommerce ────────────────────────────────────────────────
  {
    id: 'product-description',
    category: 'ecommerce',
    icon: 'inventory_2',
    name: 'Product Description',
    description: 'Feature-benefit focused copy designed to increase add-to-cart rates.',
    tags: ['Shopify', 'Amazon'],
    kind: 'product_description',
    typeLabel: 'Product Description',
    samplePrompt: 'A product description for a lightweight merino wool travel hoodie'
  },

  // ── Rednote 小红书 ───────────────────────────────────────────
  {
    id: 'rednote-seeding-note',
    category: 'rednote',
    icon: 'favorite',
    name: '种草笔记 · Seeding Note',
    description: '小红书风格的真实体验分享：亮点、使用感受、适合人群与避雷提示。',
    tags: ['小红书', '种草'],
    kind: 'rednote_note',
    typeLabel: 'Rednote Note',
    samplePrompt: '一款适合干皮的保湿面霜，秋冬使用体验很好，适合小红书种草'
  },
  {
    id: 'rednote-title-pack',
    category: 'rednote',
    icon: 'title',
    name: '爆款标题 · Title Pack',
    description: '一组高点击率的小红书标题模板，覆盖悬念、数字、反差等常用套路。',
    tags: ['标题', 'CTR'],
    kind: 'rednote_titles',
    typeLabel: 'Title Pack',
    samplePrompt: '关于一人食电煮锅的笔记标题，主打宿舍和出租屋场景'
  },
  {
    id: 'rednote-store-visit',
    category: 'rednote',
    icon: 'storefront',
    name: '探店笔记 · Store Visit',
    description: '探店/咖啡馆笔记结构：环境、点单推荐、人均与避雷，一键成稿。',
    tags: ['探店', 'Local'],
    kind: 'local_visit',
    typeLabel: 'Store Visit',
    samplePrompt: '杭州的一家日式手冲咖啡馆，环境安静，推荐冰博克拿铁'
  },
  {
    id: 'rednote-roundup',
    category: 'rednote',
    icon: 'checklist',
    name: '好物清单 · Roundup',
    description: '自用不踩雷的好物合集清单，带选购要点与人群推荐。',
    tags: ['合集', 'Listicle'],
    kind: 'roundup',
    typeLabel: 'Roundup',
    samplePrompt: '宿舍好物合集：收纳、桌面提升幸福感的平价小物'
  }
]

export function findTemplate(id) {
  return TEMPLATES.find((t) => t.id === id) || null
}
