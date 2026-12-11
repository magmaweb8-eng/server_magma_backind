<script setup lang="ts">
/**
 * LikeButton — زر إعجاب خاص تمامًا (خصوصية صارمة)
 *
 * - القلب أسود في الحالة الافتراضية (غير مُعجَب)
 * - أخضر عند التفعيل (المستخدم الحالي أعجب وحده)
 * - لا عدّاد، لا قائمة معجبين، لا إشعارات — لا يعرف أحد غير المستخدم نفسه
 *
 * يُرسل حدث toggle فقط؛ التخزين والتحقق يتمّان في الخادم.
 */
withDefaults(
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
  { modelValue: false, loading: false, size: 44, label: 'إعجاب' },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'toggle'): void;
}>();

function handleClick() {
  if (props.loading) return;
  emit('update:modelValue', !props.modelValue);
  emit('toggle');
}
</script>

<template>
  <button
    type="button"
    class="like-button"
    :class="{ liked: modelValue, loading }"
    :style="{ width: `${size}px`, height: `${size}px` }"
    :aria-pressed="modelValue"
    :aria-label="label"
    :title="label"
    :disabled="loading"
    @click.stop="handleClick"
  >
    <svg
      class="like-heart"
      :width="Math.round(size * 0.55)"
      :height="Math.round(size * 0.55)"
      viewBox="0 0 24 24"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
    <span v-if="loading" class="like-spinner" aria-hidden="true" />
  </button>
</template>

<style scoped>
.like-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(8px);
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.2s ease, border-color 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}
.like-button:hover { background: rgba(0, 0, 0, 0.65); }
.like-button:active { transform: scale(0.9); }
.like-button:disabled { cursor: wait; }

/* القلب أسود (غير مُعجَب) — يظهر بلون داكن فوق خلفية شبه شفافة فتظهر حدّته بوضوح */
.like-heart {
  fill: #000;
  stroke: #000;
  transition: fill 0.2s ease, stroke 0.2s ease, transform 0.2s ease;
}

/* مُعجَب: قلب أخضر ممتلئ — خاص بالمستخدم الحالي فقط */
.like-button.liked {
  background: rgba(16, 185, 129, 0.18);
  border-color: rgba(52, 211, 153, 0.45);
}
.like-button.liked .like-heart {
  fill: #34d399;
  stroke: #34d399;
  transform: scale(1.08);
}

.like-spinner {
  position: absolute;
  inset: 4px;
  border-radius: 9999px;
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-top-color: #fff;
  animation: like-spin 0.7s linear infinite;
  pointer-events: none;
}
@keyframes like-spin { to { transform: rotate(360deg); } }
</style>
