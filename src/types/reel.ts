/**
 * Unified Reel Video Types
 * Shared between ReelItem, ReelsFeed, and App components
 *
 * الخصوصية: لا يوجد أي عدّاد إعجاب (likes) ولا قائمة معجبين في هذه الأنواع.
 * الحقل الوحيد المتعلق بالإعجاب هو isLikedByCurrentUser:
 * هل أعجب المستخدم الحالي (المشاهد نفسه) بهذا الفيديو؟ — ولا يراه أحد غيره.
 */

export interface ReelAuthor {
  name: string;
  handle?: string;
  avatar?: string;
}

export interface ReelComment {
  id: string;
  /** معرّف صاحب التعليق — ضروري لإظهار تعديل/حذف في الواجهة فقط لصاحبه */
  clientId?: string;
  text: string;
  author: ReelAuthor;
  createdAt: string;
  timestamp: number;
}

export interface ReelVideo {
  id: string;
  videoUrl: string;
  /** صورة الغلاف (poster) — تُعرض قبل تحميل الفيديو وفي اللوحة النائبة خارج نافذة الذاكرة */
  poster?: string;
  /** الصورة المصغّرة المولّدة تلقائيًا (مرادف لـ poster عند غيابه) */
  thumbnailUrl?: string;
  /** مدة المقطع بالثواني وأبعاده — بيانات خفيفة تبقى حتى خارج نافذة العرض */
  durationSec?: number;
  width?: number;
  height?: number;
  /** معرّف صاحب الفيديو — لصلاحية حذف التعليقات على فيديوه */
  clientId?: string;
  author: ReelAuthor;
  caption?: string;
  createdAt?: string;
  timestamp?: number;
  comments?: ReelComment[];
  /** true فقط إذا كان المشاهد الحالي هو من أعجب — خاصة به وحده */
  isLikedByCurrentUser: boolean;
  /** اسم قديم مرادف لـ isLikedByCurrentUser، يُبقى للتوافق مع كود App.vue الحالي */
  isLiked?: boolean;
}

/**
 * Converts a ShortVideo (from App.vue) to ReelVideo format
 */
export function shortVideoToReelVideo(shortVideo: {
  id: string;
  videoUrl: string;
  poster?: string;
  thumbnailUrl?: string;
  durationSec?: number;
  width?: number;
  height?: number;
  clientId?: string;
  author: { name: string; handle: string; avatar: string };
  caption: string;
  createdAt: string;
  timestamp: number;
  isLikedByCurrentUser?: boolean;
  isLiked?: boolean;
  comments: Array<{
    id: string;
    clientId?: string;
    text: string;
    // Actual Comment shape in App.vue: `author` is a plain name string
    // and `avatar` lives beside it; older data may use an author object.
    author: string | { name: string; handle?: string; avatar?: string };
    avatar?: string;
    createdAt: string;
    timestamp?: number;
  }>;
}): ReelVideo {
  const likedByCurrentUser = shortVideo.isLikedByCurrentUser ?? shortVideo.isLiked ?? false;
  return {
    id: shortVideo.id,
    videoUrl: shortVideo.videoUrl,
    poster: shortVideo.poster ?? shortVideo.thumbnailUrl,
    thumbnailUrl: shortVideo.thumbnailUrl ?? shortVideo.poster,
    durationSec: shortVideo.durationSec,
    width: shortVideo.width,
    height: shortVideo.height,
    clientId: shortVideo.clientId,
    author: {
      name: shortVideo.author.name,
      handle: shortVideo.author.handle,
      avatar: shortVideo.author.avatar,
    },
    caption: shortVideo.caption,
    createdAt: shortVideo.createdAt,
    timestamp: shortVideo.timestamp,
    comments: shortVideo.comments.map((c) => {
      const parsed = Date.parse(c.createdAt);
      return {
        id: c.id,
        clientId: c.clientId,
        text: c.text,
        author: {
          name: typeof c.author === 'string' ? c.author : c.author.name,
          handle: typeof c.author === 'string' ? undefined : c.author.handle,
          avatar:
            typeof c.author === 'string'
              ? c.avatar
              : (c.author.avatar ?? c.avatar),
        },
        createdAt: c.createdAt,
        timestamp: c.timestamp ?? (Number.isFinite(parsed) ? parsed : 0),
      };
    }),
    isLikedByCurrentUser: likedByCurrentUser,
    isLiked: likedByCurrentUser,
  };
}

/**
 * Converts an array of ShortVideos to ReelVideos
 */
export function shortVideosToReelVideos(
  shortVideos: Array<Parameters<typeof shortVideoToReelVideo>[0]>,
): ReelVideo[] {
  return shortVideos.map(shortVideoToReelVideo);
}
