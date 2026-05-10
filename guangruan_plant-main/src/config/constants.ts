export const PLANT_CATEGORIES = ['室内观叶', '多肉植物', '空气净化', '花卉盆栽'] as const;

export const ARTICLE_CATEGORIES = ['养护指南', '常见病害', '新手必看'] as const;

export const USER_ROLES = ['学生', '志愿者'] as const;

export const ADOPTION_STATUSES = ['待审核', '已通过', '已驳回'] as const;

export const ACTIVITY_STATUSES = ['开放', '关闭', '取消'] as const;

export const ORDER_STATUSES = ['待处理', '已完成', '已取消'] as const;

export const PLANT_STATUS_MAP: Record<number, string> = { 1: '上架', 0: '下架' };
export const ARTICLE_STATUS_MAP: Record<number, string> = { 1: '发布中', 0: '草稿' };
export const USER_STATUS_MAP: Record<number, string> = { 1: '正常', 0: '禁用' };
export const PRODUCT_STATUS_MAP: Record<number, string> = { 1: '上架', 0: '下架' };
export const ADMIN_STATUS_MAP: Record<number, string> = { 1: '启用', 0: '禁用' };

export type BadgeType = 'success' | 'warning' | 'error' | 'default';

export const ADOPTION_BADGE_COLOR: Record<string, BadgeType> = { '已通过': 'success', '待审核': 'warning', '已驳回': 'error' };
export const ACTIVITY_BADGE_COLOR: Record<string, BadgeType> = { '开放': 'success', '关闭': 'default', '取消': 'error' };
export const ORDER_BADGE_COLOR: Record<string, BadgeType> = { '待处理': 'warning', '已完成': 'success', '已取消': 'default' };
