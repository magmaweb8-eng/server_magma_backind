<script setup lang="ts">
/**
 * SoftGreenHeartButton — زر إعجاب قلب أسود بوهج أخضر ناعم (Vue 3 Composition API)
 *
 * التصميم المطلوب بالحرف:
 * - غير مُعجَب: داخل أسود عميق (#141414) + إطار أخضر باهت (rgba(52,211,153,0.35))، بلا أي توهج.
 * - مُعجَب: داخل يبقى أسود (#0f0f0f) + إطار زمردي (#34d399) + توهج خارجي ناعم مريح للعين
 *   (drop-shadow خفيف الانتشار، شفافية 35%–45%) دون سطوع مزعج أو نيون حاد، مع نبضة scale ناعمة.
 * - إلغاء الإعجاب: يختفي التوهج بسلاسة (transition: all 0.35s ease-out) ويعود للحالة الأصلية.
 *
 * الخصوصية الكاملة: هذا المكون لا يعرض أي عدّاد ولا قائمة معجبين؛ يُصدر فقط حدث toggle،
 * والحالة (modelValue) خاصة بالمستخدم الحالي وحده — لا يراها أي مستخدم آخر ولا صاحب الفيديو.
 */
import { ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    /** هل المستخدم الحالي (المشاهد نفسه) أعجب بهذا الفيديو؟ */
    modelValue?: boolean;
    /** حالة تحميل أثناء حفظ الإعجاب في الخادم */
    loading?: boolean;
    /** حجم الزر بالبكسل (العرض = الارتفاع) */
    size?: number;
    /** تسمية وصولية (aria-label) */
    label?: string;
  }>(),
  { modelValue: false, loading: false, size: 48, label: 'إعجاب' },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'toggle', value: boolean): void;
}>();

/**
 * نبضة خفيفة عند النقر فقط (تشغيل/إيقاف كلاس مؤقت)،
 * حتى يكون الانتقال الأساسي سلسًا عبر CSS، وتظهر فرقعة ناعمة عند التفعيل.
 */
const pulsing = ref(false);
let pulseTimer: ReturnType<typeof setTimeout> | undefined;

watch(
  () => props.modelValue,
  (value) => {
    if (!value) return;
    pulsing.value = true;
    if (pulseTimer) clearTimeout(pulseTimer);
    pulseTimer = setTimeout(() => {
      pulsing.value = false;
    }, 320);
  },
);

function handleClick() {
  if (props.loading) return;
  const next = !props.modelValue;
  emit('update:modelValue', next);
  emit('toggle', next);
}
</script>

<template>
  <button
    type="button"
    class="soft-heart"
    :class="{ liked: modelValue, pulsing, loading }"
    :style="{ width: `${size}px`, height: `${size}px` }"
    :aria-pressed="modelValue"
    :aria-label="label"
    :title="label"
    :disabled="loading"
    @click.stop="handleClick"
  >
    <svg
      class="soft-heart-icon"
      :width="Math.round(size * 0.58)"
      :height="Math.round(size * 0.58)"
      viewBox="0 0 24 24"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.572" />
    </svg>
    <span v-if="loading" class="soft-heart-spinner" aria-hidden="true" />
  </button>
</template>

<style scoped>
/* الحاوية: قرص صغير مخفي تقريبًا خلف القلب الأسود، ليبدو القلب نفسه هو الزر */
.soft-heart {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 0;
  background: transparent;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  /* إلغاء الإعجاب/التوهج يحدث بسلاسة مريحة للعين */
  transition: all 0.35s ease-out;
}

/* ===== الحالة الافتراضية (غير مُعجَب) =====
   داخل أسود عميق مطفي + إطار أخضر باهت رقيق، بلا توهج إطلاقًا */
.soft-heart-icon {
  fill: #141414;
  stroke: rgba(52, 211, 153, 0.35);
  filter: drop-shadow(0 0 0 rgba(52, 211, 153, 0));
  transition: all 0.35s ease-out;
}

/* عند التمرير (سطح المكتب): يزداد وضوح الإطار الباهت قليلًا دون توهج */
.soft-heart:hover .soft-heart-icon {
  stroke: rgba(52, 211, 153, 0.55);
}

.soft-heart:active { transform: scale(0.92); }
.soft-heart:disabled { cursor: wait; }

/* ===== الحالة النشطة (مُعجَب) =====
   الداخل يبقى أسود (#0f0f0f)، والإطار زمردي (#34d399) مع توهج خارجي ناعم 40% */
.soft-heart.liked .soft-heart-icon {
  fill: #0f0f0f;
  stroke: #34d399;
  transform: scale(1.06);
  filter: drop-shadow(0 0 6px rgba(52, 211, 153, 0.4))
    drop-shadow(0 0 14px rgba(52, 211, 153, 0.18));
}

/* نبضة ناعمة لمرة واحدة عند التفعيل — cubic-bezier هادئ غير حاد */
.soft-heart.pulsing .soft-heart-icon {
  animation: soft-heart-pulse 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes soft-heart-pulse {
  0% { transform: scale(1.06); }
  45% { transform: scale(1.22); }
  100% { transform: scale(1.06); }
}

/* تركيز لوحة المفاتيح واضح دون إزعاج */
.soft-heart:focus-visible {
  outline: 2px solid rgba(52, 211, 153, 0.7);
  outline-offset: 3px;
}

.soft-heart-spinner {
  position: absolute;
  inset: 6px;
  border-radius: 9999px;
  border: 2px solid rgba(255, 255, 255, 0.22);
  border-top-color: #34d399;
  animation: soft-heart-spin 0.7s linear infinite;
  pointer-events: none;
}
@keyframes soft-heart-spin { to { transform: rotate(360deg); } }

/* احترام تقليل الحركة */
@media (prefers-reduced-motion: reduce) {
  .soft-heart,
  .soft-heart-icon { transition-duration: 0.01ms !important; }
  .soft-heart.pulsing .soft-heart-icon { animation: none; }
}
</style>
