<script setup lang="ts">
/**
 * MAGMA Responsive Header Component (@src/components/AppHeader.vue)
 * Cross-platform, cross-browser responsive top bar with RTL, icon alignment & safe area support.
 */

defineProps<{
  title?: string;
}>();

const emit = defineEmits<{
  (e: 'search'): void;
  (e: 'notify'): void;
}>();
</script>

<template>
  <header
    class="sticky top-0 z-40 w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800/80 transition-all duration-200"
    style="padding-top: max(0.5rem, var(--sat));"
  >
    <div class="max-w-7xl mx-auto px-3 sm:px-6 flex items-center justify-between h-14 gap-2">
      <!-- Brand & Title with Integrated Icon Alignment -->
      <div class="flex items-center gap-2 flex-shrink-0 min-w-0">
        <div class="app-icon text-emerald-400 font-bold text-xl tracking-tight">
          <svg class="w-7 h-7 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span class="truncate text-[var(--font-size-lg)] font-extrabold bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent">
            {{ title || 'MAGMA' }}
          </span>
        </div>
      </div>

      <!-- Action Items with Controlled Scrollable Bar on Mobile -->
      <nav class="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-1 px-1">
        <button
          type="button"
          @click="emit('search')"
          class="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 hover:text-white transition text-xs sm:text-sm font-medium btn-nowrap shrink-0 border border-slate-700/50"
        >
          <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span>بحث</span>
        </button>

        <button
          type="button"
          @click="emit('notify')"
          class="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 transition text-xs sm:text-sm font-medium btn-nowrap shrink-0 border border-emerald-500/30"
        >
          <svg class="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span>الإشعارات</span>
        </button>
      </nav>
    </div>
  </header>
</template>
