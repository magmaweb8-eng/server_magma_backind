<script setup lang="ts">
import { ref, watch, computed, onMounted, onBeforeUnmount } from 'vue';
import type { ReelVideo } from '@/types/reel';
import SoftGreenHeartButton from './SoftGreenHeartButton.vue';

const props = withDefaults(
  defineProps<{
    video: ReelVideo;
    isActive: boolean;
    isNext?: boolean;
    isMuted: boolean;
    index: number;
    /** معرّف المشاهد الحالي — زر الحذف يظهر فقط عند مطابقة video.clientId له */
    currentClientId?: string;
    /** true أثناء تنفيذ حذف هذا الفيديو على الخادم */
    isDeleting?: boolean;
    /** السابق أيضًا: يُحمَّل مسبقًا كاملًا داخل نافذة ±1 */
    isPrev?: boolean;
  }>(),
  {
    isNext: false,
    isPrev: false,
    currentClientId: '',
    isDeleting: false,
  }
);

// النافذة ±1 فقط تحمل فعليًا (السابق/الحالي/التالي) — خارجها لا يوجد <video> أصلًا (ReelsFeed)
const preloadValue = computed(() => (props.isActive || props.isNext || props.isPrev ? 'auto' : 'none'));

const emit = defineEmits<{
  (e: 'toggleMute'): void;
  (e: 'toggleLike', id: string): void;
  (e: 'openComments', video: ReelVideo): void;
  (e: 'requestDelete', id: string): void;
  (e: 'close'): void;
}>();

// الملكية فقط: لا يظهر زر الحذف لغير المالك إطلاقًا
const isOwnVideo = computed(
  () => !!props.currentClientId && !!props.video.clientId && props.video.clientId === props.currentClientId,
);

const videoRef = ref<HTMLVideoElement | null>(null);
const isPaused = ref(false);
const showOverlayIcon = ref(false);
const overlayIconType = ref<'play' | 'pause'>('play');
const overlayTimer = ref<number | null>(null);

const progress = ref(0);
const duration = ref(0);
const currentTime = ref(0);
const isBuffering = ref(false);
const hasPlaybackError = ref(false);

// object-fit ذكي: cover عند تقارب النسب، وإلا contain دون قصّ
const fitMode = ref<'cover' | 'contain'>('cover');
function handleLoadedMetadata() {
  const video = videoRef.value;
  const box = video?.closest('.reel-item-container') as HTMLElement | null;
  if (!video || !box || !video.videoWidth || !video.videoHeight || !box.clientHeight) return;
  const va = video.videoWidth / video.videoHeight;
  const ba = box.clientWidth / box.clientHeight;
  fitMode.value = Math.abs(va - ba) / ba <= 0.25 ? 'cover' : 'contain';
}

// Play / Pause management based on isActive prop
watch(
  () => props.isActive,
  async (active) => {
    const el = videoRef.value;
    if (!el) return;

    if (active) {
      hasPlaybackError.value = false;
      try {
        isPaused.value = false;
        await el.play();
      } catch (err: any) {
        // Autoplay policy fallback: if unmuted autoplay is rejected, fall back to muted
        if (err.name === 'NotAllowedError' && !props.isMuted) {
          emit('toggleMute');
          try {
            await el.play();
          } catch {
            isPaused.value = true;
          }
        } else {
          isPaused.value = true;
        }
      }
    } else {
      el.pause();
      el.currentTime = 0;
      isPaused.value = false;
      progress.value = 0;
    }
  },
  { immediate: true }
);

// Mute sync
watch(
  () => props.isMuted,
  (muted) => {
    if (videoRef.value) {
      videoRef.value.muted = muted;
    }
  }
);

function handleTimeUpdate() {
  const el = videoRef.value;
  if (!el || !el.duration) return;
  currentTime.value = el.currentTime;
  duration.value = el.duration;
  progress.value = (el.currentTime / el.duration) * 100;
}

function handleWaiting() {
  isBuffering.value = true;
}

function handlePlaying() {
  isBuffering.value = false;
  isPaused.value = false;
  hasPlaybackError.value = false;
}

function handleError() {
  isBuffering.value = false;
  hasPlaybackError.value = true;
}

// غلاف مكسور (404): إخفاؤه حتى لا يظهر إطار تالف أو طلب فاشل مكرر — الفيديو نفسه يظهر فور تحميله
const posterFailed = ref(false);
watch(() => props.video.poster ?? props.video.thumbnailUrl, () => {
  posterFailed.value = false;
});
const posterSrc = computed(() => (posterFailed.value ? undefined : (props.video.poster ?? props.video.thumbnailUrl)));
function handlePosterError() {
  posterFailed.value = true;
}

// User tap to toggle play/pause
function togglePlayPause() {
  const el = videoRef.value;
  if (!el) return;

  if (el.paused) {
    el.play().catch(() => {});
    isPaused.value = false;
    triggerOverlayIcon('play');
  } else {
    el.pause();
    isPaused.value = true;
    triggerOverlayIcon('pause');
  }
}

function triggerOverlayIcon(type: 'play' | 'pause') {
  overlayIconType.value = type;
  showOverlayIcon.value = true;
  if (overlayTimer.value) clearTimeout(overlayTimer.value);
  overlayTimer.value = window.setTimeout(() => {
    showOverlayIcon.value = false;
  }, 650);
}

onMounted(() => {
  if (videoRef.value) {
    videoRef.value.muted = props.isMuted;
  }
});

onBeforeUnmount(() => {
  if (overlayTimer.value) clearTimeout(overlayTimer.value);
  if (videoRef.value) {
    videoRef.value.pause();
    videoRef.value.src = '';
    videoRef.value.load();
  }
});
</script>

<template>
  <div
    class="reel-item-container relative flex items-center justify-center bg-black overflow-hidden select-none"
    :data-reel-index="index"
    :data-reel-id="video.id"
  >
    <!-- Background & Main Video Element -->
    <div
      class="video-touch-surface absolute inset-0 z-0 flex items-center justify-center cursor-pointer"
      @click="togglePlayPause"
    >
      <video
        ref="videoRef"
        :src="video.videoUrl"
        :poster="posterSrc"
        :preload="preloadValue"
        :muted="isMuted"
        playsinline
        webkit-playsinline
        x5-video-player-type="h5"
        x5-video-player-fullscreen="true"
        loop
        :class="['w-full h-full pointer-events-none', fitMode === 'cover' ? 'object-cover' : 'object-contain']"
        @loadedmetadata="handleLoadedMetadata"
        @timeupdate="handleTimeUpdate"
        @waiting="handleWaiting"
        @playing="handlePlaying"
        @error="handleError"
        @poster-error="handlePosterError"
      ></video>

      <!-- Gradient Vignette for Readability -->
      <div class="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80 pointer-events-none"></div>

      <!-- Buffering Spinner -->
      <div
        v-if="isBuffering"
        class="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
      >
        <div class="w-12 h-12 rounded-full border-3 border-emerald-400 border-t-transparent animate-spin"></div>
      </div>

      <!-- Subtle Centered Tap Feedback Overlay Icon -->
      <transition name="fade-scale">
        <div
          v-if="showOverlayIcon"
          class="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
        >
          <div class="w-20 h-20 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-2xl">
            <!-- Play Icon -->
            <svg
              v-if="overlayIconType === 'play'"
              class="w-10 h-10 translate-x-0.5 fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
            <!-- Pause Icon -->
            <svg
              v-else
              class="w-10 h-10 fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
            </svg>
          </div>
        </div>
      </transition>

      <!-- Persistent Center Pause Indicator (when paused) -->
      <div
        v-if="isPaused && !showOverlayIcon"
        class="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
      >
        <div class="w-16 h-16 rounded-full bg-black/50 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white shadow-xl">
          <svg class="w-8 h-8 translate-x-0.5 fill-current" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      </div>

      <!-- Playback Error Fallback -->
      <div
        v-if="hasPlaybackError"
        class="absolute inset-x-6 top-1/2 -translate-y-1/2 z-20 rounded-2xl bg-slate-900/90 border border-red-500/30 p-4 text-center text-xs text-red-200 pointer-events-none"
      >
        تعذر تشغيل هذا المقطع حالياً
      </div>
    </div>

    <!-- Top Navigation Bar: Close & Mute Controls -->
    <div
      class="top-bar absolute top-0 inset-x-0 z-30 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3"
      @click.stop
    >
      <button
        @click="$emit('close')"
        type="button"
        aria-label="إغلاق"
        class="w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white transition-transform active:scale-90"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <button
        @click="$emit('toggleMute')"
        type="button"
        :aria-label="isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'"
        class="h-10 px-3.5 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/10 flex items-center gap-1.5 text-white text-xs font-semibold transition-transform active:scale-90"
      >
        <!-- Muted Icon -->
        <svg v-if="isMuted" class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
        </svg>
        <!-- Unmuted Icon -->
        <svg v-else class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
        </svg>
        <span>{{ isMuted ? 'مكتوم' : 'صوت' }}</span>
      </button>
    </div>

    <!-- Right Side Actions Floating Bar (Like, Comments, Share) -->
    <div
      class="side-actions absolute right-3 bottom-24 z-30 flex flex-col items-center gap-4"
      @click.stop
    >
      <!-- Like Button — زر القلب الأسود بالتوهج الأخضر الناعم.
           خاص بالمشاهد الحالي وحده: يعكس isLikedByCurrentUser فقط، بلا عدّاد،
           ولا يراه أي مستخدم آخر ولا صاحب الفيديو. -->
      <SoftGreenHeartButton
        :model-value="video.isLikedByCurrentUser ?? video.isLiked ?? false"
        :size="48"
        label="إعجاب"
        @toggle="$emit('toggleLike', video.id)"
      />

      <!-- Comments Button -->
      <button
        @click="$emit('openComments', video)"
        type="button"
        class="flex flex-col items-center gap-1 group active:scale-90 transition-transform"
      >
        <div class="w-11 h-11 rounded-full bg-black/45 backdrop-blur-md border border-white/10 flex items-center justify-center text-white shadow-lg transition-colors group-hover:bg-black/60">
          <svg class="w-5 h-5 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <span class="text-[11px] font-bold text-white drop-shadow">{{ video.comments?.length || 0 }}</span>
      </button>

      <!-- Delete Button — للمالك فقط (يُخفى تمامًا عن غيره) -->
      <button
        v-if="isOwnVideo"
        @click="$emit('requestDelete', video.id)"
        type="button"
        :disabled="isDeleting"
        aria-label="حذف الفيديو"
        class="flex flex-col items-center gap-1 group active:scale-90 transition-transform disabled:opacity-60 disabled:pointer-events-none"
      >
        <div class="w-11 h-11 rounded-full bg-red-600/80 backdrop-blur-md border border-red-400/40 flex items-center justify-center text-white shadow-lg transition-colors group-hover:bg-red-600">
          <svg v-if="isDeleting" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m3 0l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6m5 5v6m4-6v6" />
          </svg>
        </div>
        <span class="text-[11px] font-bold text-red-300 drop-shadow">حذف</span>
      </button>
    </div>

    <!-- Bottom Info Overlay (Author Details + Caption) -->
    <div
      class="bottom-info absolute bottom-3 inset-x-0 z-20 px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] pr-16 text-right pointer-events-none"
      dir="rtl"
    >
      <div class="flex items-center gap-2.5 mb-2 pointer-events-auto">
        <div class="w-10 h-10 rounded-full bg-slate-800 ring-2 ring-emerald-400 overflow-hidden shrink-0 shadow-md">
          <img
            v-if="video.author.avatar"
            :src="video.author.avatar"
            :alt="video.author.name"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full flex items-center justify-center font-bold text-emerald-400 text-xs">
            {{ video.author.name ? video.author.name.charAt(0) : 'U' }}
          </div>
        </div>
        <div class="truncate">
          <h4 class="font-extrabold text-sm text-white drop-shadow truncate">{{ video.author.name }}</h4>
          <span v-if="video.author.handle" class="text-[11px] text-slate-300 drop-shadow block">@{{ video.author.handle }}</span>
        </div>
      </div>

      <!-- Caption -->
      <p
        v-if="video.caption"
        class="text-xs text-white/95 leading-relaxed font-medium drop-shadow line-clamp-2 max-w-sm"
      >
        {{ video.caption }}
      </p>
    </div>

    <!-- Slim Progress Bar at the Bottom -->
    <div class="absolute bottom-0 inset-x-0 z-30 h-1 bg-white/20 overflow-hidden pointer-events-none">
      <div
        class="h-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-[width] duration-150 ease-linear"
        :style="{ width: `${progress}%` }"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.reel-item-container {
  scroll-snap-align: start;
  scroll-snap-stop: always;
}
/* الجوال: ملء العرض 100% مع تجنب 100vw لمنع شريط التمرير الأفقي والاهتزاز */
@media (max-width: 767px) {
  .reel-item-container {
    width: 100%;
    max-width: 100%;
    height: 82dvh;
    min-height: 75dvh;
    max-height: 88dvh;
  }
}
/* سطح المكتب: حاوية كبيرة بأبعاد محسنة وارتفاع بارز */
@media (min-width: 768px) {
  .reel-item-container {
    width: min(100%, calc(85dvh * 9 / 16));
    height: 82dvh;
    aspect-ratio: 9 / 16;
    max-height: 88dvh;
    margin-inline: auto;
  }
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.fade-scale-enter-from {
  opacity: 0;
  transform: scale(0.6);
}

.fade-scale-leave-to {
  opacity: 0;
  transform: scale(1.3);
}
</style>
