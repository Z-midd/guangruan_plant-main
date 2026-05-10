export interface Admin {
  id?: number;
  username: string;
  password?: string;
  name: string;
  phone?: string;
  avatar?: string;
  status: number;
  createTime?: string;
  updateTime?: string;
}

export interface User {
  id?: number;
  name: string;
  role: string;
  points: number;
  email?: string;
  phone?: string;
  studentNo?: string;
  avatar?: string;
  status: number;
  createTime?: string;
  updateTime?: string;
}

export interface Plant {
  id?: number;
  name: string;
  scientificName?: string;
  category: string;
  stock: number;
  status: number;
  adoptionCondition?: string;
  adoptionCount: number;
  coverImage?: string;
  description?: string;
  createTime?: string;
  updateTime?: string;
}

export interface Article {
  id?: number;
  title: string;
  content?: string;
  coverImage?: string;
  category: string;
  author?: string;
  views: number;
  status: number;
  createTime?: string;
  updateTime?: string;
}

export interface Adoption {
  id?: number;
  orderNo: string;
  plantId: number;
  plantName: string;
  userId: number;
  userName: string;
  reason?: string;
  applyDate: string;
  status: string;
  reviewTime?: string;
  rejectReason?: string;
  createTime?: string;
  updateTime?: string;
}

export interface Activity {
  id?: number;
  title: string;
  description?: string;
  detail?: string;
  coverImage?: string;
  startTime: string;
  endTime: string;
  location?: string;
  organizer?: string;
  maxParticipants?: number;
  currentParticipants: number;
  status: string;
  createTime?: string;
  updateTime?: string;
}

export interface Diary {
  id?: number;
  userId: number;
  userName?: string;
  plantId: number;
  plantName?: string;
  adoptionId?: number;
  content?: string;
  images?: string;
  diaryDate: string;
  createTime?: string;
  updateTime?: string;
}

export interface Product {
  id?: number;
  name: string;
  description?: string;
  image?: string;
  points: number;
  stock: number;
  status: number;
  createTime?: string;
  updateTime?: string;
}

export interface Order {
  id?: number;
  userId: number;
  userName?: string;
  productId: number;
  productName?: string;
  points: number;
  status: string;
  exchangeTime?: string;
  createTime?: string;
  updateTime?: string;
}
