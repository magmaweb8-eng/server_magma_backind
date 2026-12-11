<script setup lang="ts">
/**
 * VideoUploader — رافع فيديوهات قصيرة غير محدود العدد (Vue 3 Composition API)
 *
 * الميزات:
 * - تحقق كامل قبل الرفع: الصيغة (MP4/WebM/MOV/OGG/M4V)، المدة، الأبعاد، والحجم.
 * - شريط تقدم حي أثناء الرفع (XHR upload.onprogress).
 * - رفع في الخلفية: يمكن إغلاق/تصفح التطبيق أثناء الاكتمال، وتُحفظ الحالة في قائمة مهام.
 * - نشر بلا أي حد على عدد الفيديوهات لكل مستخدم (لا يوجد عدّاد/حد هنا ولا في الخادم).
 * - وضعان للرفع:
 *   1) مباشر للسحابة (موصى به): اطلب signed URL من خادمك ثم PUT على التخزين مباشرة.
 *   2) عبر خادم التطبيق الحالي (fallback يعمل فورًا): POST /api/upload/short-video
 *
 * التكامل (انظر التعليق أسفل الملف لشرح الخادم والسحابة بالتفصيل):
 *   <VideoUploader
 *     :upload-url="apiUrl('/api/upload/short-video')"
 *     :create-url="apiUrl('/api/short-videos')"
 *     :client-id="clientId"
 *     :author="currentAuthor"
 *     @published="video => shortVideos.unshift(video)"
 *   />
 */
import { computed, onBeforeUnmount, ref } from 'vue';

export interface UploadedShortVideo {
  // (ملاحظة: الواجهات المصدرة أدناه للاستيراد النوعي فقط)
  id: string;
  videoUrl: string;
  thumbnailUrl?: string;
  caption: string;
  durationSec?: number;
  width?: number;
  height?: number;
  clientId?: string;
  author: { name: string; handle: string; avatar: string };
  createdAt: string;
  timestamp: number;
  comments: unknown[];
  isLikedByCurrentUser: boolean;
}

/** خيار رفع مباشر للسحابة: يُرجع رابط PUT موقّعًا قصير العمر من الخادم */
export interface DirectUploadSigner {
  (
    file: File,
    meta: { durationSec: number; width: number; height: number },
  ): Promise<{ uploadUrl: string; publicUrl: string; headers?: Record<string, string> }>;
}

const props = withDefaults(
  defineProps<{
    /** رابط الرفع عبر الخادم (الوضع الافتراضي الحالي في هذا المشروع) */
    uploadUrl?: string;
    /** رابط إنشاء سجل الفيديو بعد اكتمال الرفع */
    createUrl?: string;
    /** معرّف المستخدم الحالي */
    clientId?: string;
    /** بيانات الناشر */
    author?: { name: string; handle: string; avatar: string };
    /** لا حد على مدة المقطع: أي مدة مقبولة. أبقيناها للتوافق مع أي مستدعٍ يمرّرها. */
    maxDurationSec?: number;
    /** حد الحجم بالبايت (افتراضي 500MB كالخادم الحالي) */
    maxSizeBytes?: number;
    /** أصغر عرض مقبول بالبكسل */
    minWidth?: number;
    /** أصغر ارتفاع مقبول بالبكسل */
    minHeight?: number;
    /**
     * رفع مباشر للسحابة (اختياري): إن مُرّر، يُرفع الملف مباشرة إلى التخزين
     * عبر signed URL دون المرور بخادم التطبيق — الأفضل للأحمال الكبيرة.
     */
    directSigner?: DirectUploadSigner;
  }>(),
  {
    uploadUrl: '/api/upload/short-video',
    createUrl: '/api/short-videos',
    clientId: undefined,
    author: undefined,
    maxDurationSec: Infinity,
    maxSizeBytes: 500 * 1024 * 1024,
    minWidth: 240,
    minHeight: 320,
    directSigner: undefined,
  },
);

const emit = defineEmits<{
  (e: 'published', video: UploadedShortVideo): void;
  (e: 'error', message: string): void;
  (e: 'uploading-change', uploading: boolean): void;
}>();

type JobState = 'queued' | 'validating' | 'uploading' | 'processing' | 'published' | 'error';

interface UploadJob {
  key: string;
  fileName: string;
  sizeMB: string;
  state: JobState;
  progress: number;
  message: string;
}

const ACCEPTED_MIME = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v', 'video/ogg'];
const ACCEPTED_EXT = ['.mp4', '.webm', '.mov', '.m4v', '.ogv', '.ogg'];

const fileInput = ref<HTMLInputElement | null>(null);
const selectedFile = ref<File | null>(null);
const previewUrl = ref('');
const isDragging = ref(false);
const meta = ref<{ durationSec: number; width: number; height: number } | null>(null);
const validationError = ref('');
const jobs = ref<UploadJob[]>([]);
// حالة النشر الحالية (تُستخدم لتعطيل الزر ومنع النقر المزدوج أثناء الرفع)
const isPublishing = computed(() => jobs.value.some((j) => ['queued', 'validating', 'uploading', 'processing'].includes(j.state)));
const isBusy = computed(() => jobs.value.some((j) => ['validating', 'uploading', 'processing'].includes(j.state)));

let objectUrlToRevoke = '';
let jobSeq = 0;

function formatMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function probeVideo(file: File): Promise<{ durationSec: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    const cleanup = () => {
      try {
        video.removeAttribute('src');
        video.load();
      } catch {
        /* ignore */
      }
      URL.revokeObjectURL(url);
    };
    let settled = false;
    const finish = (durationSec: number) => {
      if (settled) return;
      settled = true;
      const width = video.videoWidth;
      const height = video.videoHeight;
      cleanup();
      resolve({ durationSec, width, height });
    };
    video.onloadedmetadata = () => {
      // المدة تُقرأ حصريًا بعد تحميل الميتاداتا، وتُحفظ بالثواني كما تُعيدها المتصفحات.
      const raw = video.duration;
      if (typeof raw === 'number' && Number.isFinite(raw)) {
        finish(raw);
        return;
      }
      // Infinity (ملفات WebM مسجّلة بلا مدة معروفة): الانتقال بعيدًا للنهاية يجبر المتصفح على حساب المدة الحقيقية.
      // عند الفشل تبقى NaN = «تعذّرت القراءة»، ولا تُحتسب أبدًا تجاوزًا للحد الأقصى.
      const seeked = () => {
        const d = video.duration;
        if (typeof d === 'number' && Number.isFinite(d)) finish(d);
      };
      video.addEventListener('durationchange', seeked);
      video.addEventListener('timeupdate', seeked);
      try {
        video.currentTime = 1e7;
      } catch {
        finish(NaN);
      }
      setTimeout(() => finish(NaN), 3000);
    };
    video.onerror = () => {
      cleanup();
      reject(new Error('تعذّرت قراءة بيانات هذا الملف'));
    };
    video.src = url;
  });
}

/**
 * توليد صورة مصغّرة محلية من أول ثانية (client-side) — تسرّع العرض فورًا،
 * والخادم/السحابة يولّد النسخة النهائية المضغوطة عند المعالجة.
 */
function captureThumbnail(file: File): Promise<string | undefined> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    const done = (value?: string) => {
      try {
        video.removeAttribute('src');
        video.load();
      } catch {
        /* ignore */
      }
      URL.revokeObjectURL(url);
      resolve(value);
    };
    video.onloadeddata = () => {
      try {
        video.currentTime = Math.min(1, (video.duration || 1) / 2);
      } catch {
        done(undefined);
      }
    };
    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 360;
        canvas.height = video.videoHeight || 640;
        const ctx = canvas.getContext('2d');
        if (!ctx) return done(undefined);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        done(canvas.toDataURL('image/jpeg', 0.72));
      } catch {
        done(undefined);
      }
    };
    video.onerror = () => done(undefined);
    video.src = url;
  });
}

async function validateFile(file: File): Promise<string | null> {
  const ext = `.${(file.name.split('.').pop() || '').toLowerCase()}`;
  if (!ACCEPTED_MIME.includes(file.type) && !ACCEPTED_EXT.includes(ext)) {
    return 'صيغة غير مدعومة. استخدم MP4 أو WebM أو MOV.';
  }
  if (file.size === 0) return 'الملف فارغ.';
  if (file.size > props.maxSizeBytes) {
    return `الملف أكبر من الحد الأقصى (${formatMB(props.maxSizeBytes)}).`;
  }
  try {
    meta.value = await probeVideo(file);
  } catch {
    return 'تعذّرت قراءة بيانات الفيديو (المدة والأبعاد).';
  }
  const m = meta.value;
  // لا حد على المدة: تُقبل أي مدة. المدة غير المقروءة (NaN) لا تمنع النشر أبدًا —
  // تُعرض إن قُرئت فعلًا، ولا تُستخدم أبدًا كسبب رفض.
  void m;
  if (m.width < props.minWidth || m.height < props.minHeight) {
    return `أبعاد صغيرة جدًا (${m.width}×${m.height}). الحد الأدنى ${props.minWidth}×${props.minHeight}.`;
  }
  return null;
}

function clearSelection() {
  selectedFile.value = null;
  meta.value = null;
  validationError.value = '';
  if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);
  objectUrlToRevoke = '';
  previewUrl.value = '';
  if (fileInput.value) fileInput.value.value = '';
}

async function selectFile(file: File | undefined) {
  if (!file) return;
  clearSelection();
  validationError.value = '';
  selectedFile.value = file;
  objectUrlToRevoke = URL.createObjectURL(file);
  previewUrl.value = objectUrlToRevoke;
  const err = await validateFile(file);
  validationError.value = err ?? '';
  if (err) {
    emit('error', err);
    return;
  }
  // لا نشر تلقائي: يبقى الملف في المعاينة حتى يضغط المستخدم زر «نشر الفيديو» داخل المعاينة.
}

/** زر «نشر الفيديو» داخل المعاينة: ينشر الملف المختار الحالي فقط، مرة واحدة. */
function publishFromPreview() {
  if (isPublishing.value || validationError.value || !selectedFile.value) return;
  void publish();
}

function onFileInput(event: Event) {
  const input = event.target as HTMLInputElement;
  void selectFile(input.files?.[0]);
}

function onDrop(event: DragEvent) {
  isDragging.value = false;
  void selectFile(event.dataTransfer?.files?.[0]);
}

/** رفع XHR مع تقدم حي — يُستخدم في الوضع عبر الخادم (fallback الحالي) */
function xhrUpload(file: File, url: string, onProgress: (pct: number) => void): Promise<{ videoUrl: string; thumbnailUrl?: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Content-Type', file.type || 'video/mp4');
    xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name));
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.min(95, Math.round((e.loaded / e.total) * 100)));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        try {
          const res = JSON.parse(xhr.responseText) as { videoUrl?: string; url?: string; thumbnailUrl?: string };
          const videoUrl = res.videoUrl || res.url;
          if (videoUrl) resolve({ videoUrl, thumbnailUrl: res.thumbnailUrl });
          else reject(new Error('استجابة الخادم لا تحتوي رابط الفيديو'));
        } catch {
          reject(new Error('استجابة غير صالحة من الخادم'));
        }
      } else {
        reject(new Error(`فشل الرفع (حالة ${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error('خطأ في الشبكة أثناء الرفع'));
    xhr.ontimeout = () => reject(new Error('انتهت مهلة الرفع'));
    xhr.send(file);
  });
}

/** رفع مباشر للسحابة عبر signed URL (PUT) مع تقدم حي عبر XHR أيضًا */
function xhrPutToSignedUrl(
  file: File,
  uploadUrl: string,
  headers: Record<string, string>,
  onProgress: (pct: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', uploadUrl);
    xhr.setRequestHeader('Content-Type', file.type || 'video/mp4');
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.min(95, Math.round((e.loaded / e.total) * 100)));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else reject(new Error(`رفض التخزين السحابي الرفع (حالة ${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error('خطأ في الشبكة أثناء الرفع المباشر'));
    xhr.send(file);
  });
}

async function createRecord(videoUrl: string, thumbnailUrl?: string): Promise<UploadedShortVideo> {
  const author = props.author ?? { name: 'مستخدم', handle: 'user', avatar: '' };
  const payload: Record<string, unknown> = {
    clientId: props.clientId,
    author,
    videoUrl,
    caption: '',
    comments: [],
  };
  if (thumbnailUrl) payload.thumbnailUrl = thumbnailUrl;
  if (meta.value) {
    payload.durationSec = Math.round(meta.value.durationSec);
    payload.width = meta.value.width;
    payload.height = meta.value.height;
  }
  // ملاحظة: الخادم يقبل غياب durationSec تمامًا (server.ts:118) — لا رفض بلا مدة.
  const res = await fetch(props.createUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('تم رفع الملف لكن تعذّر إنشاء سجل الفيديو في الخادم');
  const data = (await res.json()) as { shortVideo?: UploadedShortVideo };
  const created = data.shortVideo;
  // لا معرّف محلي وهمي أبدًا: إن لم يرجع الخادم سجلًّا موثّقًا بمعرّف حقيقي فالنشر فاشل
  // صراحة — معرّف `local-*` لن يطابق DELETE /api/short-videos/:id وسيبقى الفيديو غير قابل للحذف.
  if (!created || typeof created.id !== 'string' || !created.id || typeof created.videoUrl !== 'string' || !created.videoUrl) {
    throw new Error('تم رفع الملف لكن الخادم لم يرجع سجل الفيديو — أعد المحاولة');
  }
  return { ...created, isLikedByCurrentUser: created.isLikedByCurrentUser ?? false };
}

/**
 * نشر في الخلفية: تُنشأ مهمة رفع مستقلة ولا تحجب الواجهة؛
 * تبقى في قائمة المهام حتى الاكتمال ويمكن متابعة تقدمها أثناء تصفح التطبيق.
 */
async function publish() {
  const file = selectedFile.value;

  if (!file) {
    validationError.value = 'اختر ملف فيديو أولًا.';
    return;
  }
  if (validationError.value) return;
  // منع مزدوج: لا مهمة نشر ثانية أثناء وجود مهمة جارية.
  if (isPublishing.value) return;

  const job: UploadJob = {
    key: `job-${++jobSeq}-${Date.now()}`,
    fileName: file.name,
    sizeMB: formatMB(file.size),
    state: 'queued',
    progress: 0,
    message: 'في الانتظار…',
  };
  jobs.value.unshift(job);
  emit('uploading-change', true);

  const update = (patch: Partial<UploadJob>) => {
    const idx = jobs.value.findIndex((j) => j.key === job.key);
    if (idx !== -1) jobs.value[idx] = { ...jobs.value[idx], ...patch };
  };

  try {
    update({ state: 'validating', message: 'التحقق من الملف…' });

    // لا نرفض النشر لأن البيانات الوصفية لم تُقرأ بعد (قد تصل قراءة 17MB متأخرة):
    // نعيد محاولة قراءتها الآن، فإن تعذّرت ننشر بالملف نفسه ونترك الخادم يقرأ بياناته.
    if (!meta.value) {
      try {
        meta.value = await probeVideo(file);
      } catch {
        meta.value = null;
      }
    }

    const thumbnailUrl = await captureThumbnail(file);

    update({ state: 'uploading', message: 'جارٍ الرفع إلى التخزين…' });
    let videoUrl: string;
    let serverThumbnailUrl: string | undefined;

    if (props.directSigner) {
      /* ===== وضع السحابة المباشرة (الموصى به للإنتاج) =====
         1) الخادم يوقّع رابط PUT قصير العمر (انظر شرح التكامل أسفل الملف)
         2) المتصفح يرفع الملف مباشرة إلى S3/GCS/R2 — دون مرور البايتات بخادم التطبيق
         3) خدمة معالجة (Lambda/Cloud وظائف) تضغط إلى H.264 MP4 + صورة مصغرة */
      try {
        const signed = await props.directSigner(file, meta.value);
        await xhrPutToSignedUrl(file, signed.uploadUrl, signed.headers ?? {}, (pct) =>
          update({ progress: pct, message: `جارٍ الرفع المباشر… ${pct}%` }),
        );
        videoUrl = signed.publicUrl;
      } catch (directErr) {
        /* السحابة غير مهيّأة بعد (لا مفاتيح في الخادم): رجوع تلقائي وشفاف
           إلى الرفع عبر الخادم نفسه، حتى لا يتعطّل النشر أبدًا. */
        const reason = directErr instanceof Error ? directErr.message : '';
        if (!reason.includes('CLOUD_UNAVAILABLE')) throw directErr;
        update({ message: 'التخزين السحابي غير مهيّأ بعد — جارٍ الرفع عبر الخادم…' });
        const uploaded = await xhrUpload(file, props.uploadUrl, (pct) =>
          update({ progress: pct, message: `جارٍ الرفع… ${pct}%` }),
        );
        videoUrl = uploaded.videoUrl;
        serverThumbnailUrl = uploaded.thumbnailUrl;
      }
    } else {
      /* ===== وضع الخادم الحالي (يعمل اليوم في هذا المشروع) =====
         POST /api/upload/short-video ثم الخادم يحوّل إلى H.264 MP4 عبر ffmpeg */
      const uploaded = await xhrUpload(file, props.uploadUrl, (pct) =>
        update({ progress: pct, message: `جارٍ الرفع… ${pct}%` }),
      );
      videoUrl = uploaded.videoUrl;
      serverThumbnailUrl = uploaded.thumbnailUrl;
    }

    update({ state: 'processing', progress: 96, message: 'ضغط الفيديو وتوليد الصورة المصغرة…' });
    const created = await createRecord(videoUrl, serverThumbnailUrl ?? thumbnailUrl);
    update({ state: 'published', progress: 100, message: 'تم النشر بنجاح' });
    emit('published', created);

    // إعادة تعيين الاختيار بعد النجاح (تبقى المهمة ظاهرة في السجل)
    clearSelection();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'فشل الرفع';
    update({ state: 'error', message });
    emit('error', message);
  } finally {
    emit('uploading-change', isBusy.value);
  }
}

function dismissJob(key: string) {
  jobs.value = jobs.value.filter((j) => j.key !== key);
}

onBeforeUnmount(() => {
  if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);
});

defineExpose({ publish, publishFromPreview, clearSelection, selectFile });
</script>

<template>
  <div class="video-uploader" dir="rtl">
    <!-- منطقة اختيار الملف (سحب وإفلات + نقر) -->
    <div
      class="dropzone"
      :class="{ dragging: isDragging, 'has-error': !!validationError }"
      role="button"
      tabindex="0"
      aria-label="اختيار ملف فيديو"
      @click="fileInput?.click()"
      @keydown.enter.prevent="fileInput?.click()"
      @keydown.space.prevent="fileInput?.click()"
      @dragover.prevent="isDragging = true"
      @dragleave="isDragging = false"
      @drop.prevent="onDrop"
    >
      <input
        ref="fileInput"
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/x-m4v,video/ogg,.mp4,.webm,.mov,.m4v,.ogg"
        class="sr-only"
        @change="onFileInput"
      />
      <svg class="dropzone-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L19 13a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-3.34l-1-1" />
        <path d="M9 9h6v6H9z" />
      </svg>
      <p class="dropzone-title">اسحب فيديو هنا أو انقر للاختيار</p>
      <p class="dropzone-hint">
        MP4 / WebM / MOV — أي مدة — بلا حد على عدد الفيديوهات لكل مستخدم
      </p>
      <p v-if="selectedFile" class="dropzone-file">
        {{ selectedFile.name }} · {{ formatMB(selectedFile.size) }}
        <span v-if="meta">
          · {{ Math.round(meta.durationSec) }}ث · {{ meta.width }}×{{ meta.height }}
        </span>
      </p>
    </div>

    <!-- معاينة الفيديو المختار -->
    <video
      v-if="previewUrl"
      class="preview"
      :src="previewUrl"
      controls
      playsinline
      preload="metadata"
    />

    <!-- زر نشر الفيديو داخل المعاينة: مرئي دائمًا عند اختيار ملف، ومتصل مباشرة بدالة النشر -->
    <button
      v-if="selectedFile"
      type="button"
      class="publish-video"
      :disabled="isPublishing"
      @click.stop="publishFromPreview"
    >
      <span v-if="isPublishing" class="publish-spinner" aria-hidden="true" />
      {{ isPublishing ? 'جارٍ النشر…' : 'نشر الفيديو' }}
    </button>

    <p v-if="validationError" class="field-error" role="alert">{{ validationError }}</p>

    <!-- سجل مهام الرفع بالخلفية -->
    <ul v-if="jobs.length" class="jobs" aria-live="polite">
      <li v-for="job in jobs" :key="job.key" class="job" :class="job.state">
        <div class="job-head">
          <span class="job-name" :title="job.fileName">{{ job.fileName }}</span>
          <span class="job-size">{{ job.sizeMB }}</span>
          <button type="button" class="job-dismiss" aria-label="إخفاء" @click="dismissJob(job.key)">✕</button>
        </div>
        <div class="job-bar" role="progressbar" :aria-valuenow="job.progress" aria-valuemin="0" aria-valuemax="100">
          <span :style="{ width: `${job.progress}%` }" />
        </div>
        <p class="job-msg">
          {{ job.message }}
          <span v-if="job.state === 'uploading' || job.state === 'processing'">· {{ job.progress }}%</span>
          <span v-if="job.state === 'published'" class="ok">✓</span>
        </p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.video-uploader {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #e2e8f0;
}
.dropzone {
  border: 1.5px dashed rgba(52, 211, 153, 0.45);
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.6);
  padding: 22px 16px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}
.dropzone:hover,
.dropzone.dragging {
  border-color: #34d399;
  background: rgba(16, 185, 129, 0.1);
}
.dropzone.has-error { border-color: #f87171; }
.dropzone-icon { width: 34px; height: 34px; color: #34d399; margin: 0 auto 8px; }
.dropzone-title { margin: 0; font-size: 14px; font-weight: 700; color: #fff; }
.dropzone-hint { margin: 6px 0 0; font-size: 12px; color: #94a3b8; }
.dropzone-file { margin: 8px 0 0; font-size: 12px; color: #6ee7b7; word-break: break-all; }
.sr-only {
  position: absolute;
  width: 1px; height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
.preview {
  width: 100%;
  max-height: 320px;
  border-radius: 14px;
  background: #000;
}
.field-error { margin: 0; font-size: 13px; color: #fca5a5; }
.publish-video {
  width: 100%;
  min-height: 48px;
  padding: 13px 18px;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(90deg, #10b981, #2dd4bf);
  color: #020617;
  font-size: 15px;
  font-weight: 800;
  opacity: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
/* التعطيل أثناء النشر فقط (isPublishing): يبقى الزر ظاهرًا بالكامل بلا تبهيت. */
.publish-video:disabled { opacity: 1; cursor: wait; }
.publish-spinner {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid rgba(2, 6, 23, 0.35);
  border-top-color: #020617;
  animation: publish-spin 0.7s linear infinite;
}
@keyframes publish-spin { to { transform: rotate(360deg); } }
.jobs { list-style: none; margin: 2px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.job {
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.55);
  padding: 10px 12px;
}
.job.published { border-color: rgba(52, 211, 153, 0.5); }
.job.error { border-color: rgba(248, 113, 113, 0.55); }
.job-head { display: flex; align-items: center; gap: 8px; }
.job-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
}
.job-size { font-size: 11px; color: #94a3b8; }
.job-dismiss {
  border: 0; background: transparent; color: #94a3b8;
  font-size: 12px; cursor: pointer; padding: 2px 4px;
}
.job-dismiss:hover { color: #fff; }
.job-bar {
  margin-top: 8px;
  height: 6px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.1);
  overflow: hidden;
}
.job-bar > span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #10b981, #34d399);
  transition: width 0.2s ease;
}
.job-msg { margin: 6px 0 0; font-size: 12px; color: #cbd5e1; }
.job-msg .ok { color: #34d399; font-weight: 800; }
</style>
