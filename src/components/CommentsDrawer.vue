<script setup lang="ts">
/**
 * CommentsDrawer — تعليقات عامة على فيديو قصير
 *
 * - تظهر التعليقات فورًا لجميع المستخدمين (تحديث لحظي عبر الخادم)
 * - التعديل/الحذف لصاحب التعليق فقط (في الواجهة هنا، وفي الخادم أيضًا)
 * - حذف أي تعليق لصاحب الفيديو على فيديو الخاص به فقط (لا تعديل)
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import type { ReelComment } from '@/types/reel';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    comments: ReelComment[];
    /** معرّف المستخدم الحالي — لصلاحيات التعديل/الحذف في الواجهة */
    currentUserId?: string;
    /** معرّف صاحب الفيديو — يحق له حذف أي تعليق على فيديوه */
    videoOwnerId?: string;
    /** حالة إرسال تعليق جديد */
    submitting?: boolean;
    /** رفض/حفظ تعليق أثناء التحرير */
    savingEdit?: boolean;
  }>(),
  { currentUserId: undefined, videoOwnerId: undefined, submitting: false, savingEdit: false },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'add', text: string): void;
  (e: 'edit', commentId: string, text: string): void;
  (e: 'delete', commentId: string): void;
}>();

const draft = ref('');
const editingId = ref<string | null>(null);
const editDraft = ref('');
const editInputEl = ref<HTMLTextAreaElement | null>(null);
const listEl = ref<HTMLDivElement | null>(null);
let lastCount = 0;

const trimmedDraft = computed(() => draft.value.trim());
const canSubmit = computed(() => trimmedDraft.value.length > 0 && !props.submitting);
const canSaveEdit = computed(() => editDraft.value.trim().length > 0 && !props.savingEdit);

function close() {
  emit('update:modelValue', false);
}

function isMine(comment: ReelComment): boolean {
  return !!props.currentUserId && comment.clientId === props.currentUserId;
}

function canDelete(comment: ReelComment): boolean {
  if (isMine(comment)) return true;
  // صاحب الفيديو يحذف أي تعليق على فيديو الخاص به (ولا يعدّله)
  return !!props.videoOwnerId && props.videoOwnerId === props.currentUserId;
}

function submit() {
  if (!canSubmit.value) return;
  emit('add', trimmedDraft.value);
  draft.value = '';
}

function startEdit(comment: ReelComment) {
  editingId.value = comment.id;
  editDraft.value = comment.text;
  nextTick(() => editInputEl.value?.focus());
}

function cancelEdit() {
  editingId.value = null;
  editDraft.value = '';
}

function saveEdit() {
  if (!canSaveEdit.value || !editingId.value) return;
  emit('edit', editingId.value, editDraft.value.trim());
  cancelEdit();
}

function requestDelete(commentId: string) {
  emit('delete', commentId);
  if (editingId.value === commentId) cancelEdit();
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.modelValue) {
    cancelEdit();
    close();
  }
}

/** تمرير تلقائي إلى أحدث تعليق عند وصوله (تحديث لحظي) */
watch(
  () => props.comments.length,
  async (count) => {
    if (count > lastCount) {
      await nextTick();
      const el = listEl.value;
      if (el) el.scrollTop = el.scrollHeight;
    }
    lastCount = count;
  },
);

watch(
  () => props.modelValue,
  (open) => { if (open) document.addEventListener('keydown', handleKeydown); },
);

onBeforeUnmount(() => document.removeEventListener('keydown', handleKeydown));

function initials(name?: string): string {
  return (name?.trim()?.charAt(0) || '؟').toUpperCase();
}
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-fade">
      <div v-if="modelValue" class="drawer-backdrop" @click="close">
        <section
          class="comments-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="تعليقات الفيديو"
          @click.stop
        >
          <header class="drawer-header">
            <h3>التعليقات ({{ comments.length }})</h3>
            <button type="button" class="close-btn" aria-label="إغلاق التعليقات" @click="close">✕</button>
          </header>

          <div ref="listEl" class="comments-list">
            <p v-if="comments.length === 0" class="empty-state">لا توجد تعليقات بعد — كن أول من يعلّق</p>

            <article v-for="comment in comments" :key="comment.id" class="comment">
              <span v-if="comment.author?.avatar" class="avatar">
                <img :src="comment.author.avatar" :alt="comment.author.name || ''" />
              </span>
              <span v-else class="avatar avatar-fallback">{{ initials(comment.author?.name) }}</span>

              <div class="comment-body">
                <div class="comment-meta">
                  <strong>{{ comment.author?.name || 'مستخدم' }}</strong>
                  <span class="handle" v-if="comment.author?.handle">@{{ comment.author.handle }}</span>
                  <time>{{ comment.createdAt }}</time>
                </div>

                <template v-if="editingId === comment.id">
                  <textarea
                    ref="editInputEl"
                    v-model="editDraft"
                    rows="2"
                    class="edit-input"
                    aria-label="نص التعليق المعدَّل"
                    @keydown.enter.ctrl="saveEdit"
                    @keydown.esc="cancelEdit"
                  />
                  <div class="edit-actions">
                    <button type="button" class="btn-save" :disabled="!canSaveEdit" @click="saveEdit">
                      {{ savingEdit ? 'جارٍ الحفظ…' : 'حفظ' }}
                    </button>
                    <button type="button" class="btn-cancel" @click="cancelEdit">إلغاء</button>
                  </div>
                </template>
                <template v-else>
                  <p class="comment-text">{{ comment.text }}</p>
                  <div v-if="isMine(comment) || canDelete(comment)" class="comment-actions">
                    <button v-if="isMine(comment)" type="button" @click="startEdit(comment)">تعديل</button>
                    <button
                      v-if="canDelete(comment)"
                      type="button"
                      class="danger"
                      @click="requestDelete(comment.id)"
                    >حذف</button>
                  </div>
                </template>
              </div>
            </article>
          </div>

          <form class="add-form" @submit.prevent="submit">
            <input
              v-model="draft"
              type="text"
              placeholder="أضف تعليقًا…"
              aria-label="اكتب تعليقًا"
              autocomplete="off"
            />
            <button type="submit" :disabled="!canSubmit">
              {{ submitting ? 'جارٍ الإرسال…' : 'إرسال' }}
            </button>
          </form>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.comments-drawer {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: 85dvh;
  background: #0b0f14;
  color: #e5edf5;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-bottom: none;
  border-radius: 20px 20px 0 0;
  overflow: hidden;
}
.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}
.drawer-header h3 { margin: 0; font-size: 14px; font-weight: 700; }
.close-btn {
  border: 0;
  background: transparent;
  color: #9fb3c8;
  font-size: 16px;
  cursor: pointer;
  padding: 4px 8px;
}
.comments-list {
  flex: 1;
  min-height: 120px;
  overflow-y: auto;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  -webkit-overflow-scrolling: touch;
}
.empty-state { color: #7d8ea3; font-size: 13px; text-align: center; margin: auto 0; }
.comment { display: flex; gap: 10px; }
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  flex-shrink: 0;
  overflow: hidden;
  background: #1b2634;
}
.avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.avatar-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #34d399;
  font-weight: 700;
  font-size: 12px;
}
.comment-body { flex: 1; min-width: 0; }
.comment-meta { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
.comment-meta strong { font-size: 12px; }
.handle { color: #7d8ea3; font-size: 11px; }
.comment-meta time { color: #5f7288; font-size: 10px; margin-inline-start: auto; }
.comment-text { margin: 3px 0 0; font-size: 13px; line-height: 1.6; word-break: break-word; }
.comment-actions { display: flex; gap: 12px; margin-top: 4px; }
.comment-actions button {
  border: 0;
  background: transparent;
  color: #9fb3c8;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}
.comment-actions button:hover { color: #34d399; }
.comment-actions button.danger:hover { color: #f87171; }
.edit-input {
  width: 100%;
  margin-top: 6px;
  background: #111a24;
  border: 1px solid rgba(52, 211, 153, 0.4);
  border-radius: 10px;
  color: #fff;
  padding: 8px 10px;
  font-size: 13px;
  resize: vertical;
  outline: none;
}
.edit-actions { display: flex; gap: 8px; margin-top: 6px; }
.btn-save, .btn-cancel {
  border: 0;
  border-radius: 8px;
  padding: 5px 12px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.btn-save { background: #10b981; color: #04150d; }
.btn-save:disabled { opacity: 0.4; cursor: not-allowed; }
.btn-cancel { background: #1b2634; color: #cbd5e1; }
.add-form {
  display: flex;
  gap: 8px;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom));
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}
.add-form input {
  flex: 1;
  min-width: 0;
  background: #111a24;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 9999px;
  color: #fff;
  padding: 9px 14px;
  font-size: 13px;
  outline: none;
}
.add-form input:focus { border-color: rgba(52, 211, 153, 0.6); }
.add-form button {
  border: 0;
  border-radius: 9999px;
  padding: 9px 18px;
  background: #10b981;
  color: #04150d;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}
.add-form button:disabled { opacity: 0.4; cursor: not-allowed; }

/* سطح المكتب: لوحة جانبية عصرية يمينًا */
@media (min-width: 768px) {
  .drawer-backdrop { align-items: stretch; justify-content: flex-end; }
  .comments-drawer {
    width: 400px;
    max-width: 92vw;
    max-height: none;
    height: 100dvh;
    border-radius: 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    border-inline-start: 1px solid rgba(255, 255, 255, 0.08);
  }
}

.drawer-fade-enter-active, .drawer-fade-leave-active { transition: opacity 0.2s ease; }
.drawer-fade-enter-from, .drawer-fade-leave-to { opacity: 0; }
.drawer-fade-enter-active .comments-drawer { transition: transform 0.25s ease; }
.drawer-fade-enter-from .comments-drawer { transform: translateY(16px); }
</style>
