<script setup lang="ts">
/**
 * MAGMA Responsive Media Card Component (@src/components/MediaCard.vue)
 * Flexbox/Grid responsive card with safe aspect ratio preservation & icon alignment.
 */

defineProps<{
  title: string;
  category?: string;
  imageUrl?: string;
  aspectRatio?: 'video' | 'vertical' | 'square';
}>();
</script>

<template>
  <article class="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-lg flex flex-col transition hover:border-slate-700">
    <!-- Image/Media Header with Aspect Ratio Container -->
    <div class="relative w-full overflow-hidden bg-slate-950">
      <img
        v-if="imageUrl"
        :src="imageUrl"
        :alt="title"
        :class="[
          'w-full object-cover transition-transform duration-300 hover:scale-105',
          aspectRatio === 'vertical' ? 'responsive-aspect-vertical' : aspectRatio === 'square' ? 'responsive-aspect-square' : 'responsive-aspect-video'
        ]"
        loading="lazy"
      />
      <div v-else class="responsive-aspect-video w-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-slate-500">
        <svg class="w-10 h-10 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>

      <span v-if="category" class="absolute top-3 inset-inline-start-3 px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md text-emerald-400 text-xs font-semibold border border-emerald-500/20">
        {{ category }}
      </span>
    </div>

    <!-- Content Body -->
    <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
      <div>
        <h4 class="text-[var(--font-size-base)] font-bold text-slate-100 line-clamp-2 leading-snug">
          {{ title }}
        </h4>
        <div class="mt-2 text-xs text-slate-400 flex items-center gap-2 flex-wrap">
          <span class="inline-flex items-center gap-1">
            <svg class="w-3.5 h-3.5 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>منذ 5 دقائق</span>
          </span>
        </div>
      </div>

      <!-- Action Footer with Icon Button -->
      <div class="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
        <button
          type="button"
          class="app-icon text-xs font-medium text-emerald-400 hover:text-emerald-300 transition"
        >
          <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
          <span>عرض التفاصيل</span>
        </button>
      </div>
    </div>
  </article>
</template>
