<template>
  <div class="landing">
    <!-- Top nav -->
    <header class="lp-nav">
      <div class="lp-nav-inner">
        <RouterLink to="/" class="lp-logo t-headline-md">Lumina AI</RouterLink>
        <nav class="lp-links t-body-sm">
          <a href="#workspace" @click.prevent="scrollTo('workspace')">Features</a>
          <RouterLink to="/templates">Templates</RouterLink>
          <a href="#" @click.prevent="toast('Pricing is not part of this local demo — everything here is free.', 'info')">Pricing</a>
        </nav>
        <div class="lp-actions t-body-sm">
          <RouterLink to="/generate" class="lp-login">Log In</RouterLink>
          <RouterLink to="/generate" class="btn btn-primary btn-sm">Get Started</RouterLink>
        </div>
      </div>
    </header>

    <!-- Hero -->
    <section class="hero">
      <div class="lp-badge">
        <MsIcon name="auto_awesome" :size="14" fill />
        <span class="t-label-sm">Lumina v2.0 is now live</span>
      </div>
      <h1 class="t-display hero-title">
        AI Powered<br />
        <span class="hero-grad">Copywriting for Everyone</span>
      </h1>
      <p class="t-body-lg hero-sub">
        Break through writer's block with our minimalist AI workspace. Generate high-converting
        social media posts, compelling blog articles, and engaging emails in seconds.
      </p>
      <div class="hero-cta">
        <RouterLink to="/generate" class="btn btn-ai">
          Start Generating
          <MsIcon name="arrow_forward" :size="18" />
        </RouterLink>
        <RouterLink to="/generate" class="btn btn-outline">View Demo</RouterLink>
      </div>

      <!-- Browser mockup -->
      <div id="workspace" class="mockup card card-lg">
        <div class="mockup-bar">
          <span class="dot" /><span class="dot" /><span class="dot" />
        </div>
        <div class="mockup-body">
          <div class="sk sk-title" />
          <div class="sk" style="width: 92%" />
          <div class="sk" style="width: 78%" />
          <div class="sk" style="width: 56%" />
          <div class="sk sk-gap" />
          <div class="sk" style="width: 88%" />
          <div class="sk" style="width: 94%" />
          <!-- floating AI toolbar like the demo -->
          <div class="mock-toolbar">
            <MsIcon name="auto_awesome" :size="15" fill />
            <span>Rewrite</span>
            <div class="mt-sep" />
            <span>Make Shorter</span>
            <div class="mt-sep" />
            <span>Change Tone</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Templates for every workflow -->
    <section class="wf">
      <h2 class="t-headline-lg" style="text-align: center">Templates for every workflow</h2>
      <p class="t-body-md muted" style="text-align: center; margin-top: 8px">
        Choose a starting point and let Lumina craft the perfect message.
      </p>
      <div class="wf-grid">
        <div
          v-for="card in workflowCards"
          :key="card.title"
          class="wf-card card"
          :class="{ wide: card.wide }"
          @click="$router.push(card.to)"
        >
          <div class="wf-icon"><MsIcon :name="card.icon" :size="22" /></div>
          <h3 class="t-headline-sm">{{ card.title }}</h3>
          <p class="t-body-sm muted">{{ card.desc }}</p>
          <span class="wf-watermark material-symbols-outlined">{{ card.watermark }}</span>
        </div>
      </div>
      <div style="text-align: center; margin-top: 28px">
        <RouterLink to="/templates" class="btn btn-outline">
          Browse the full library
          <MsIcon name="arrow_forward" :size="18" />
        </RouterLink>
      </div>
    </section>

    <!-- Footer -->
    <footer class="lp-foot">
      <div class="lp-foot-inner">
        <span class="t-headline-sm" style="font-family: var(--font-head)">Lumina AI</span>
        <span class="t-body-sm muted">© 2026 Lumina AI Copywriting. All rights reserved.</span>
        <div class="lp-foot-links t-body-sm">
          <a href="#" @click.prevent="toast('Privacy: everything stays on your machine.', 'info')">Privacy Policy</a>
          <a href="#" @click.prevent="toast('Terms: be kind and write great copy.', 'info')">Terms of Service</a>
          <a href="#" @click.prevent="toast('Contact: support@lumina.local', 'info')">Contact</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import MsIcon from '../components/MsIcon.vue'
import { toast } from '../store/app'

const workflowCards = [
  { title: 'Social Media', desc: 'Engaging posts, Rednote seeding notes, and captions optimized for reach.', icon: 'tag', watermark: 'tag', to: '/generate?template=rednote-seeding-note', wide: true },
  { title: 'Email Campaigns', desc: 'Cold outreach and newsletters that convert.', icon: 'mail', watermark: 'mail', to: '/generate?template=email-sequence' },
  { title: 'Blog Articles', desc: 'SEO-optimized long-form content generated in sections.', icon: 'article', watermark: 'article', to: '/generate?template=blog-post-outline' },
  { title: 'Ad Copy', desc: 'High-converting headlines and descriptions for Google and Meta ads, tailored to your target audience.', icon: 'campaign', watermark: 'campaign', to: '/generate?template=facebook-ad-copy', wide: true }
]

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
</script>

<style scoped>
.landing { min-height: 100vh; background: var(--md-background); display: flex; flex-direction: column; }

.lp-nav {
  position: sticky; top: 0; z-index: 50;
  background: rgba(249, 249, 255, .85); backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--md-surface-variant);
}
.lp-nav-inner {
  max-width: 1080px; margin: 0 auto; padding: 0 24px; height: 60px;
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
}
.lp-logo { color: var(--md-primary); font-weight: 700; }
.lp-links { display: flex; gap: 24px; }
.lp-links a { color: var(--md-on-surface-variant); }
.lp-links a:hover { color: var(--accent); }
.lp-actions { display: flex; align-items: center; gap: 16px; }
.lp-login { color: var(--accent); font-weight: 500; }

.hero {
  padding: 72px 24px 48px;
  text-align: center;
  background: linear-gradient(180deg, #eef3ff 0%, rgba(249, 249, 255, 0) 100%);
}
.lp-badge {
  display: inline-flex; align-items: center; gap: 6px;
  background: var(--md-surface-container-lowest); color: var(--accent);
  border: 1px solid var(--md-surface-variant);
  padding: 6px 14px; border-radius: var(--radius-full);
  box-shadow: var(--shadow-1); margin-bottom: 28px;
}
.hero-title { color: var(--md-on-surface); }
.hero-grad {
  background: linear-gradient(90deg, #1a56db 0%, #93b4f8 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.hero-sub { max-width: 560px; margin: 20px auto 32px; color: var(--md-on-surface-variant); }
.hero-cta { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; }

.mockup { max-width: 640px; margin: 56px auto 0; overflow: hidden; text-align: left; }
.mockup-bar { display: flex; gap: 6px; padding: 12px 16px; border-bottom: 1px solid var(--md-surface-variant); background: var(--md-surface-container-low); }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--md-outline-variant); }
.mockup-body { position: relative; padding: 28px 28px 48px; display: flex; flex-direction: column; gap: 12px; }
.sk { height: 12px; border-radius: var(--radius-full); background: var(--md-primary-fixed); opacity: .8; }
.sk-title { width: 46%; height: 16px; background: var(--md-surface-container); }
.sk-gap { width: 34%; margin-top: 12px; }
.mock-toolbar {
  position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%);
  display: flex; align-items: center; gap: 10px;
  background: var(--toolbar-dark); color: #fff;
  font-size: 12px; font-weight: 500; font-family: var(--font-head);
  padding: 7px 14px; border-radius: var(--radius-sm);
  box-shadow: var(--shadow-2); white-space: nowrap;
}
.mt-sep { width: 1px; height: 14px; background: rgba(255, 255, 255, .25); }

.wf { padding: 72px 24px; max-width: 1080px; margin: 0 auto; width: 100%; }
.wf-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 40px; }
.wf-card { position: relative; overflow: hidden; padding: 24px; cursor: pointer; transition: transform .18s ease, box-shadow .18s ease; }
.wf-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-hover); }
.wf-card.wide { grid-column: span 2; }
.wf-icon {
  width: 44px; height: 44px; border-radius: var(--radius-sm);
  background: var(--md-primary-fixed); color: var(--accent);
  display: flex; align-items: center; justify-content: center; margin-bottom: 16px;
}
.wf-card h3 { margin-bottom: 6px; }
.wf-card p { max-width: 340px; }
.wf-watermark {
  position: absolute; right: -18px; bottom: -26px; font-size: 120px;
  color: var(--md-surface-container); pointer-events: none; user-select: none;
}

.lp-foot { border-top: 1px solid var(--md-surface-variant); margin-top: auto; background: var(--md-surface-container-low); }
.lp-foot-inner {
  max-width: 1080px; margin: 0 auto; padding: 24px;
  display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
}
.lp-foot-links { display: flex; gap: 20px; }
.lp-foot-links a { color: var(--md-secondary); }
.lp-foot-links a:hover { color: var(--accent); }

@media (max-width: 860px) {
  .lp-links { display: none; }
  .wf-grid { grid-template-columns: 1fr; }
  .wf-card.wide { grid-column: span 1; }
}
</style>
