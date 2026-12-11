<script lang="ts">
import { shortVideosToReelVideos, type ReelVideo } from '@/types/reel';

export interface ReelsPage {
  videos: ReelVideo[];
  nextCursor: string | null;
  hasMore: boolean;
}

export type ReelsPageFetcher = (cursor: string | null, limit: number) => Promise<ReelsPage>;

/**
 * مساعد تصدير: تحويل استجابة الشكل القديم { shortVideos } إلى صفحات بمؤشر،
 * حتى يستخدم App.vue fetchPage دون تغيير الخادم الحالي. انظر شرح التكامل.
 */
export function shortVideosPageFetcher(
  baseFetch: () => Promise<{ shortVideos: unknown[]; nextCursor?: string | null }>,
): ReelsPageFetcher {
  let sent = false;
  return async (cursor: string | null, _limit: number) => {
    if (sent) {
      // الخادم الحالي يرجع القائمة كاملة دفعة واحدة؛ لا توجد صفحة ثانية حقيقية.
      return { videos: [], nextCursor: cursor, hasMore: false };
    }
    sent = true;
    const data = await baseFetch();
    const videos = shortVideosToReelVideos(
      (data.shortVideos ?? []) as Parameters<typeof shortVideosToReelVideos>[0],
    );
    return { videos, nextCursor: null, hasMore: false };
  };
}
</script>

<script setup lang="ts">
/**
 * ReelsFeed — خلاصة فيديوهات قصيرة لا نهائية (Vue 3 Composition API)
 *
 * إدارة الذاكرة الذكية (DOM Recycling):
 * - يُعرض في الشجرة فقط: الحالي + السابق + التالي (window ±1)،
 *   وتُبقى مدة/أبعاد/صورة مصغرة للبقية كبيانات خفيفة في props.videos (لا عناصر <video>).
 * - الفيديوهات خارج النافذة: تُزال عناصرها من DOM تمامًا (تفريغ الذاكرة والفكّ الترميزي)،
 *   وتُعرض بدلًا منها لوحة نائبة بنفس الارتفاع للحفاظ على مواضع التمرير (scroll snap).
 * - عند عودة فيديو للنافذة يُعاد تحميله بـ preload="metadata/auto" من الصورة المصغرة/poster.
 * - نتيجة ذلك: مهما بلغ عدد الفيديوهات المنشورة، الذاكرة DOM ثابتة (≈3 مشغّلات كحد أقصى).
 *
 * الخلاصة اللانهائية:
 * - تصفح بمؤشر (cursor-based pagination): كل طلب يجلب دفعة صغيرة (5–10) بمؤشر nextCursor
 *   يرجع من الخادم، فلا تتكرر العناصر ولا تنكسر عند الحذف/الإضافة أثناء التصفح.
 * - يُطلق loadMore تلقائيًا قبل نهاية النافذة بـ 3 عناصر (وقت إبقاء كافٍ لوصول الدفعة التالية).
 *
 * ملاحظة تكامل:
 * - هذا المكون يدعم مسارين:
 *   (أ) تمرير videos جاهزة + hasMore (كما في App.vue الحالي) — يعمل فورًا.
 *   (ب) تمرير fetchPage (دالة تجلب صفحة بمؤشر) — يصبح المصدر الوحيد للصفحات.
 *   في المسار (ب) يجب أن يرجع الخادم: { videos, nextCursor, hasMore }.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import ReelItem from './ReelItem.vue';

const props = withDefaults(
  defineProps<{
    /** فيديوهات جاهزة (مسار App.vue الحالي). تُتجاهل عند تمرير fetchPage */
    videos?: ReelVideo[];
    /** جالب صفحات بمؤشر (مسار المؤشر الحديث) — إن وُجد يصبح المصدر الوحيد */
    fetchPage?: ReelsPageFetcher;
    /** حجم الدفعة لكل طلب (5–10 موصى به) */
    pageSize?: number;
    initialIndex?: number;
    hasMore?: boolean;
    isLoading?: boolean;
    /** نصف عرض نافذة العرض بالعناصر: 1 = السابق/الحالي/التالي فقط */
    windowRadius?: number;
    /** معرّف المشاهد الحالي — يُمرَّر لزر الحذف المشروط بالمالك */
    currentClientId?: string;
    /** معرّف الفيديو الجاري حذفه حاليًا على الخادم (إن وجد) */
    deletingShortVideoId?: string | null;
    /** رسالة خطأ حذف لعرضها دون إزالة العنصر */
    deleteError?: string;
  }>(),
  {
    videos: () => [],
    fetchPage: undefined,
    pageSize: 8,
    initialIndex: 0,
    hasMore: true,
    isLoading: false,
    windowRadius: 1,
    currentClientId: '',
    deletingShortVideoId: null,
    deleteError: '',
  },
);

const emit = defineEmits<{
  (e: 'loadMore'): void;
  (e: 'close'): void;
  (e: 'like', id: string): void;
  (e: 'openComments', video: ReelVideo): void;
  (e: 'requestDelete', id: string): void;
  (e: 'activeChange', index: number, video: ReelVideo | null): void;
}>();

const containerRef = ref<HTMLElement | null>(null);
const activeIndex = ref<number>(props.initialIndex);
const savedMuted = localStorage.getItem('magma_reels_muted');
const isMuted = ref<boolean>(savedMuted !== null ? savedMuted === 'true' : true);
const isMutedValue = computed<boolean>(() => isMuted.value === true);

function toggleGlobalMute() {
  isMuted.value = !isMuted.value;
  localStorage.setItem('magma_reels_muted', String(isMuted.value));
}

/* ===== مصدر البيانات: صفحات بمؤشر أو قائمة جاهزة ===== */
const fetchedVideos = ref<ReelVideo[]>([]);
const nextCursor = ref<string | null>(null);
const fetchedHasMore = ref(true);
const fetchingPage = ref(false);
const fetchFailed = ref(false);

const useFetcher = computed(() => typeof props.fetchPage === 'function');
const allVideos = computed<ReelVideo[]>(() => (useFetcher.value ? fetchedVideos.value : props.videos));

const effectiveHasMore = computed(() =>
  useFetcher.value ? fetchedHasMore.value : props.hasMore,
);
const effectiveLoading = computed(() => (useFetcher.value ? fetchingPage.value : props.isLoading));

async function loadNextPage() {
  if (!useFetcher.value || fetchingPage.value || !fetchedHasMore.value) return;
  fetchingPage.value = true;
  fetchFailed.value = false;
  try {
    const page = await props.fetchPage!(nextCursor.value, props.pageSize);
    const known = new Set(fetchedVideos.value.map((v) => v.id));
    const fresh = (page.videos ?? []).filter((v) => !known.has(v.id));
    if (fresh.length) fetchedVideos.value = [...fetchedVideos.value, ...fresh];
    nextCursor.value = page.nextCursor ?? null;
    fetchedHasMore.value = page.hasMore && !!page.nextCursor;
    if (!fresh.length && fetchedVideos.value.length === 0) fetchFailed.value = true;
  } catch (err) {
    console.error('Failed to load reels page:', err);
    fetchFailed.value = true;
  } finally {
    fetchingPage.value = false;
  }
}

/** إتاحة إشارة يدوية من الأب عندما يكون المصدر قائمة جاهزة (App.vue) */
function requestMore() {
  if (useFetcher.value) void loadNextPage();
  else emit('loadMore');
}

/* ===== نافذة الذاكرة: إبقاء السابق/الحالي/التالي فقط ===== */
function isInWindow(index: number): boolean {
  return Math.abs(index - activeIndex.value) <= props.windowRadius;
}

/** عناصر DOM المُعادة تدويرها: كل فيديو خارج النافذة يُستبدل بلوحة نائبة خفيفة بنفس الارتفاع */
const renderedItems = computed(() =>
  allVideos.value.map((video, idx) => ({
    video,
    idx,
    active: isInWindow(idx),
  })),
);

let observer: IntersectionObserver | null = null;

function setupIntersectionObserver() {
  if (observer) observer.disconnect();
  const container = containerRef.value;
  if (!container) return;

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
          const indexAttr = entry.target.getAttribute('data-reel-index');
          if (indexAttr !== null) {
            const index = parseInt(indexAttr, 10);
            if (!isNaN(index) && activeIndex.value !== index) {
              activeIndex.value = index;
              emit('activeChange', index, allVideos.value[index] ?? null);
            }
          }
        }
      });
    },
    { root: container, threshold: [0.7] },
  );

  observeItems();
}

function observeItems() {
  const container = containerRef.value;
  if (!container || !observer) return;
  container
    .querySelectorAll('[data-reel-index]')
    .forEach((el) => observer?.observe(el));
}

/* إعادة ملاحظة العناصر المنشأة حديثًا (دفعات جديدة/دخول النافذة) */
watch(
  () => allVideos.value.length,
  async () => {
    await nextTick();
    observeItems();
  },
);

/* عندما تتغير النافذة (نشط جديد)، العناصر الداخلة حديثًا تحتاج إعادة ملاحظة */
watch(activeIndex, async () => {
  await nextTick();
  observeItems();
});

/* تحميل مسبق للصفحة التالية قبل النفاد بـ 3 */
watch(activeIndex, (idx) => {
  if (idx >= allVideos.value.length - 3 && effectiveHasMore.value && !effectiveLoading.value) {
    requestMore();
  }
});

/* بعد حذف مؤكّد من الخادم (إزالة من القائمة): حافظ على العنصر النشط،
   أو انتقل لما بعده/السابق عند حذف النشط نفسه، وأغلق العارض عند الفراغ. */
watch(
  () => allVideos.value.map((v) => v.id),
  async (newIds, oldIds) => {
    if (!oldIds || oldIds.length === 0) return;
    const removedIds = oldIds.filter((id) => !newIds.includes(id));
    if (removedIds.length === 0) return;
    const prevActiveId = oldIds[activeIndex.value];
    const prevActiveIndex = activeIndex.value;
    await nextTick();
    if (newIds.length === 0) {
      activeIndex.value = 0;
      emit('close');
      return;
    }
    let nextIndex = prevActiveIndex;
    if (prevActiveId && newIds.includes(prevActiveId)) {
      nextIndex = newIds.indexOf(prevActiveId);
    } else {
      nextIndex = Math.min(prevActiveIndex, newIds.length - 1);
    }
    if (nextIndex !== activeIndex.value) activeIndex.value = nextIndex;
    const target = containerRef.value?.querySelector(`[data-reel-index="${nextIndex}"]`) as HTMLElement | null;
    target?.scrollIntoView({ behavior: 'auto', block: 'start' });
    emit('activeChange', activeIndex.value, allVideos.value[activeIndex.value] ?? null);
  },
  { flush: 'post' },
);

/* تنقل بلوحة المفاتيح (Async فعليًا) */
function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'PageDown') {
    event.preventDefault();
    scrollToIndex(activeIndex.value + 1);
  } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
    event.preventDefault();
    scrollToIndex(activeIndex.value - 1);
  } else if (event.key === 'Escape') {
    emit('close');
  }
}

function scrollToIndex(index: number) {
  if (index < 0 || index >= allVideos.value.length) return;
  const container = containerRef.value;
  if (!container) return;
  const target = container.querySelector(`[data-reel-index="${index}"]`) as HTMLElement;
  if (target) target.scrollIntoView({ behavior: 'smooth' });
}

async function hydrateFromFetcher() {
  if (!useFetcher.value) return;
  await loadNextPage();
  if (props.initialIndex > 0) {
    // اجلب صفحات إضافية حتى الوصول للفهرس المطلوب (لروابط المشاركة العميقة)
    let guard = 0;
    while (
      activeIndex.value < props.initialIndex &&
      fetchedHasMore.value &&
      guard < 50
    ) {
      guard++;
      await loadNextPage();
    }
  }
}

onMounted(async () => {
  window.addEventListener('keydown', handleKeyDown);
  await nextTick();
  setupIntersectionObserver();
  await hydrateFromFetcher();
  if (props.initialIndex > 0 && props.initialIndex < allVideos.value.length) {
    scrollToIndex(props.initialIndex);
  }
  emit('activeChange', activeIndex.value, allVideos.value[activeIndex.value] ?? null);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeyDown);
  if (observer) {
    observer.disconnect();
    observer = null;
  }
});

defineExpose({ scrollToIndex, loadNextPage, activeIndex });
</script>

<template>
  <div class="fixed inset-0 z-[1000] w-full h-[100dvh] bg-black select-none overflow-hidden flex justify-center">
    <!-- Desktop Center Wrapper -->
    <div class="relative w-full sm:w-[min(92vw,calc(100dvh*9/16))] h-[100dvh] bg-black shadow-2xl overflow-hidden">
      <div
        v-if="deleteError"
        class="absolute top-20 inset-x-4 z-40 rounded-xl bg-red-950/90 border border-red-500/40 px-4 py-2.5 text-center text-xs font-bold text-red-200 shadow-xl pointer-events-none"
      >
        {{ deleteError }}
      </div>
      <div
        ref="containerRef"
        class="reels-feed-container w-full h-full overflow-y-scroll overflow-x-hidden scroll-smooth"
      >
        <template v-if="allVideos.length > 0">
          <template v-for="item in renderedItems" :key="item.video.id">
            <!-- داخل النافذة: مشغّل حقيقي -->
            <ReelItem
              v-if="item.active"
              :video="item.video"
              :index="item.idx"
              :is-active="item.idx === activeIndex"
              :is-next="item.idx === activeIndex + 1"
              :is-prev="item.idx === activeIndex - 1"
              :is-muted="isMutedValue"
              :current-client-id="currentClientId"
              :is-deleting="deletingShortVideoId === item.video.id"
              @toggle-mute="toggleGlobalMute"
              @toggle-like="$emit('like', item.video.id)"
              @open-comments="$emit('openComments', item.video)"
              @request-delete="$emit('requestDelete', $event)"
              @close="$emit('close')"
            />
            <!-- خارج النافذة: لوحة نائبة خفيفة تحافظ على مواضع التمرير دون أي <video> -->
            <div
              v-else
              class="reel-placeholder"
              :data-reel-index="item.idx"
              aria-hidden="true"
            >
              <img
                v-if="item.video.poster"
                :src="item.video.poster"
                :alt="item.video.author.name"
                class="reel-placeholder-img"
                loading="lazy"
              />
              <p class="reel-placeholder-hint">فيديو {{ item.idx + 1 }}</p>
            </div>
          </template>
        </template>

        <!-- Empty State -->
        <div
          v-else-if="!effectiveLoading"
          class="w-full h-full flex flex-col items-center justify-center gap-4 text-center px-6 text-slate-400"
        >
          <svg class="w-16 h-16 text-slate-600" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9A2.25 2.25 0 0013.5 5.25h-9A2.25 2.25 0 004.5 18.75z" />
          </svg>
          <p class="text-sm font-semibold">
            {{ fetchFailed ? 'تعذّر تحميل الفيديوهات. تحقق من الاتصال وحاول مجددًا.' : 'لا توجد مقاطع ريلز متاحة حالياً' }}
          </p>
          <button
            v-if="fetchFailed"
            class="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
            @click="loadNextPage"
          >
            إعادة المحاولة
          </button>
          <button
            v-else
            class="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
            @click="$emit('close')"
          >
            إغلاق
          </button>
        </div>

        <div v-if="effectiveLoading" class="feed-loading" aria-live="polite">
          <div class="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
          <span>جارٍ تحميل المزيد…</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.reels-feed-container {
  scroll-snap-type: y mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.reels-feed-container::-webkit-scrollbar { display: none; }

/* اللوحة النائبة: نفس أبعاد عنصر الريل تمامًا حتى لا تقفز مواضع التمرير */
.reel-placeholder {
  scroll-snap-align: start;
  scroll-snap-stop: always;
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #050505;
}
.reel-placeholder-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.45;
}
.reel-placeholder-hint {
  position: relative;
  color: rgba(255, 255, 255, 0.55);
  font-size: 12px;
  font-weight: 700;
}
@media (max-width: 767px) {
  .reel-placeholder {
    width: 100%;
    max-width: 100%;
    height: 82dvh;
    min-height: 75dvh;
    max-height: 88dvh;
  }
}
@media (min-width: 768px) {
  .reel-placeholder {
    width: min(100%, calc(85dvh * 9 / 16));
    height: 82dvh;
    aspect-ratio: 9 / 16;
    max-height: 88dvh;
    margin-inline: auto;
  }
}

.feed-loading {
  width: 100%;
  padding: 16px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(0, 0, 0, 0.6);
  color: #34d399;
  font-size: 12px;
  font-weight: 700;
}
</style>
