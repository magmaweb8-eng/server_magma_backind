<script setup lang="ts">
/**
 * ReelPlayer — مشغّل فيديو قصير متجاوب (Vue 3 Composition API)
 *
 * نسبة الأبعاد:
 * - الجوال: يملأ الشاشة بالكامل (100vw × 100dvh)
 * - سطح المكتب/الشاشات الكبيرة: حاوية متمركزة بنسبة 9/16، بارتفاع أقصى 100dvh،
 *   على خلفية داكنة — دون قصّ أو تشويه للفيديو الأصلي.
 *
 * اختيار fit الذكي:
 * - إذا كانت نسبة الفيديو قريبة من نسبة الحاوية (فرق ≤ 25%) → object-fit: cover
 * - وإلا (فيديو أفقي داخل حاوية عمودية مثلاً) → object-fit: contain
 *   حتى لا يُقصّ أي جزء من المحتوى.
 */
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    src: string;
    poster?: string;
    /** هل هذا الفيديو هو الظاهر حالياً؟ يُشغَّل فقط عندها. */
    isActive?: boolean;
    muted?: boolean;
    loop?: boolean;
    /** يفرض contain دائمًا إن طُلب (مثلاً لمقاطع أفقية) */
    forceContain?: boolean;
  }>(),
  { poster: undefined, isActive: true, muted: false, loop: true, forceContain: false },
);

const emit = defineEmits<{
  (e: 'toggleMute'): void;
  (e: 'ready'): void;
}>();

const videoEl = ref<HTMLVideoElement | null>(null);
const rootEl = ref<HTMLDivElement | null>(null);
const isPlaying = ref(false);
const fitMode = ref<'cover' | 'contain'>('cover');
const showIcon = ref(false);
let iconTimer: ReturnType<typeof setTimeout> | undefined;
let resizeObserver: ResizeObserver | undefined;

function flashIcon() {
  showIcon.value = true;
  if (iconTimer) clearTimeout(iconTimer);
  iconTimer = setTimeout(() => { showIcon.value = false; }, 450);
}

/**
 * object-fit ذكي:
 * - نسبة الفيديو قريبة من نسبة الحاوية (فرق ≤ 25%) → cover (ملء الشاشة كتطبيقات الريلز، دون قصّ ملحوظ)
 * - غير ذلك → contain (لا قصّ، لا تشويه، تظهر حواف سوداء فقط)
 */
function computeFit() {
  const video = videoEl.value;
  const box = rootEl.value;
  if (!video || !box || !video.videoWidth || !video.videoHeight) return;
  if (props.forceContain) {
    fitMode.value = 'contain';
    return;
  }
  const boxW = box.clientWidth;
  const boxH = box.clientHeight;
  if (!boxW || !boxH) return;
  const videoAspect = video.videoWidth / video.videoHeight;
  const boxAspect = boxW / boxH;
  const diff = Math.abs(videoAspect - boxAspect) / boxAspect;
  fitMode.value = diff <= 0.25 ? 'cover' : 'contain';
}

async function playVideo() {
  const video = videoEl.value;
  if (!video) return;
  video.muted = props.muted;
  try {
    await video.play();
  } catch {
    video.muted = true;
    await video.play().catch(() => { /* يبقى متوقفًا حتى يتفاعل المستخدم */ });
  }
}

function pauseVideo() {
  videoEl.value?.pause();
}

function togglePlay() {
  const video = videoEl.value;
  if (!video) return;
  if (video.paused) void playVideo();
  else video.pause();
  flashIcon();
}

watch(() => props.isActive, (active) => { if (active) void playVideo(); else pauseVideo(); });

watch(() => props.src, async () => {
  await nextTick();
  videoEl.value?.load();
  computeFit();
  if (props.isActive) void playVideo();
});

watch(() => props.muted, (muted) => {
  if (videoEl.value) videoEl.value.muted = muted;
});

onMounted(() => {
  const video = videoEl.value;
  if (video) video.muted = props.muted;
  computeFit();
  if (props.isActive) void playVideo();
  if (rootEl.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(computeFit);
    resizeObserver.observe(rootEl.value);
  }
});

onUnmounted(() => {
  resizeObserver?.disconnect();
  if (iconTimer) clearTimeout(iconTimer);
  pauseVideo();
});

defineExpose({ playVideo, pauseVideo, togglePlay });
</script>

<template>
  <div
    ref="rootEl"
    class="reel-player"
    :class="fitMode === 'cover' ? 'fit-cover' : 'fit-contain'"
    @click="togglePlay"
  >
    <video
      ref="videoEl"
      :src="src"
      :poster="poster"
      playsinline
      webkit-playsinline="true"
      preload="metadata"
      :loop="loop"
      @loadedmetadata="computeFit"
      @playing="isPlaying = true"
      @pause="isPlaying = false"
    />
    <span v-if="showIcon" class="play-icon" aria-hidden="true">
      <svg v-if="isPlaying" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
      <svg v-else viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.88l10.5-6.86a1.04 1.04 0 0 0 0-1.76L9.56 4.26A1.04 1.04 0 0 0 8 5.14z"/></svg>
    </span>
  </div>
</template>

<style scoped>
/* الحاوية الخارجية: تملأ الشاشة على الجوال، وتتوسط الفيديو على سطح المكتب */
.reel-player {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  background: #000;
  overflow: hidden;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.reel-player video {
  width: 100%;
  height: 100%;
  display: block;
  background: #000;
}
.reel-player.fit-cover video { object-fit: cover; }
.reel-player.fit-contain video { object-fit: contain; }

.play-icon {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}
.play-icon svg {
  width: 84px;
  height: 84px;
  color: rgba(255, 255, 255, 0.92);
  filter: drop-shadow(0 4px 24px rgba(0, 0, 0, 0.6));
}

/* ===== سطح المكتب والشاشات الكبيرة: توسيط 9/16 على خلفية داكنة ===== */
@media (min-width: 768px) {
  .reel-player {
    /* عرض الحاوية = ارتفاع الشاشة × 9/16 — لا تتجاوز ارتفاع الشاشة أبدًا */
    width: min(100%, calc(100dvh * 9 / 16));
    max-height: 100dvh;
    height: auto;
    aspect-ratio: 9 / 16;
    margin-inline: auto;
  }
}

/* ===== الجوال: ملء الشاشة بالكامل ===== */
@media (max-width: 767px) {
  .reel-player {
    width: 100vw;
    height: 100dvh;
    min-height: 100dvh;
  }
}
</style>
