<script setup lang="ts">
/**
 * MAGMA Responsive Modal Component (@src/components/ResponsiveModal.vue)
 * Dynamic 100dvh responsive dialog supporting iOS safe areas, mobile sheet & desktop centering.
 */

defineProps<{
  show: boolean;
  title: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="show"
        class="fixed inset-0 z-[1000] w-full h-[100dvh] min-h-[100dvh] bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200 overflow-hidden"
        style="padding-bottom: max(0.75rem, var(--sab)); padding-top: max(0.75rem, var(--sat));"
        @click.self="emit('close')"
      >
        <div
          role="dialog"
          aria-modal="true"
          :aria-label="title"
          class="bg-slate-900 border border-slate-800 sm:border-slate-700/60 rounded-t-[1.75rem] sm:rounded-3xl w-full max-w-lg max-h-[min(90dvh,42rem)] overflow-hidden flex flex-col shadow-2xl relative"
        >
          <!-- Mobile Pull Indicator handle -->
          <div aria-hidden="true" class="sm:hidden w-10 h-1 rounded-full bg-slate-700 mx-auto mt-2.5 mb-1 shrink-0"></div>

          <!-- Dialog Header -->
          <div class="flex items-center justify-between border-b border-slate-800 px-5 py-4 shrink-0 bg-slate-900/90">
            <h3 class="text-[var(--font-size-base)] font-bold text-slate-100 truncate pr-2">
              {{ title }}
            </h3>
            <button
              type="button"
              @click="emit('close')"
              class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition shrink-0"
              aria-label="إغلاق النافذة"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Dialog Scrollable Body -->
          <div class="p-5 overflow-y-auto space-y-4 text-slate-300 text-sm sm:text-base flex-1">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
