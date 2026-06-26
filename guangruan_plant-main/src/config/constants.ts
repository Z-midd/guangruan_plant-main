import i18n from '../i18n';

const t = (key: string) => i18n.t(key);

export const PLANT_CATEGORIES_KEYS = ['categories.plant.indoor', 'categories.plant.succulent', 'categories.plant.airPurify', 'categories.plant.flower'] as const;
export const ARTICLE_CATEGORIES_KEYS = ['categories.article.careGuide', 'categories.article.disease', 'categories.article.beginner'] as const;
export const USER_ROLES_KEYS = ['roles.student', 'roles.volunteer'] as const;

// Keep original Chinese values as API identifiers, but provide translated labels
export const PLANT_CATEGORIES = ['室内观叶', '多肉植物', '空气净化', '花卉盆栽'] as const;
export const ARTICLE_CATEGORIES = ['养护指南', '常见病害', '新手必看'] as const;
export const USER_ROLES = ['学生', '志愿者'] as const;

export const ADOPTION_STATUSES = ['待审核', '已通过', '已驳回'] as const;
export const ACTIVITY_STATUSES = ['开放', '关闭', '取消'] as const;
export const ORDER_STATUSES = ['待处理', '已完成', '已取消'] as const;

// Status maps now return i18n keys
export const PLANT_STATUS_MAP: Record<number, string> = { 1: 'status.onShelf', 0: 'status.offShelf' };
export const ARTICLE_STATUS_MAP: Record<number, string> = { 1: 'status.published', 0: 'status.draft' };
export const USER_STATUS_MAP: Record<number, string> = { 1: 'status.active', 0: 'status.disabled' };
export const PRODUCT_STATUS_MAP: Record<number, string> = { 1: 'status.onShelf', 0: 'status.offShelf' };
export const ADMIN_STATUS_MAP: Record<number, string> = { 1: 'status.active', 0: 'status.disabled' };

export type BadgeType = 'success' | 'warning' | 'error' | 'default';

export const ADOPTION_BADGE_COLOR: Record<string, BadgeType> = { '已通过': 'success', '待审核': 'warning', '已驳回': 'error' };
export const ACTIVITY_BADGE_COLOR: Record<string, BadgeType> = { '开放': 'success', '关闭': 'default', '取消': 'error' };
export const ORDER_BADGE_COLOR: Record<string, BadgeType> = { '待处理': 'warning', '已完成': 'success', '已取消': 'default' };

// Helper to get translated category label from value
export const CATEGORY_LABEL_MAP: Record<string, string> = {
  '室内观叶': 'categories.plant.indoor',
  '多肉植物': 'categories.plant.succulent',
  '空气净化': 'categories.plant.airPurify',
  '花卉盆栽': 'categories.plant.flower',
  '养护指南': 'categories.article.careGuide',
  '常见病害': 'categories.article.disease',
  '新手必看': 'categories.article.beginner',
};

export const ROLE_LABEL_MAP: Record<string, string> = {
  '学生': 'roles.student',
  '志愿者': 'roles.volunteer',
};

export const STATUS_LABEL_MAP: Record<string, string> = {
  '待审核': 'status.pending',
  '已通过': 'status.approved',
  '已驳回': 'status.rejected',
  '开放': 'status.open',
  '关闭': 'status.closed',
  '取消': 'status.cancelled',
  '待处理': 'status.toProcess',
  '已完成': 'status.completed',
  '已取消': 'status.orderCancelled',
};
