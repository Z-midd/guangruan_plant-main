export const validateUsername = (v: string) => {
  if (!v || !v.trim()) return '账号不能为空';
  if (v.trim().length < 3) return '账号至少3个字符';
  if (v.trim().length > 20) return '账号最多20个字符';
  if (!/^[a-zA-Z0-9_]+$/.test(v.trim())) return '账号只能包含字母、数字和下划线';
  return '';
};

export const validatePassword = (v: string) => {
  if (!v) return '密码不能为空';
  if (v.length < 6) return '密码至少6位';
  if (v.length > 30) return '密码最多30位';
  return '';
};

export const validateName = (v: string) => {
  if (!v || !v.trim()) return '姓名不能为空';
  if (v.trim().length < 2) return '姓名至少2个字符';
  return '';
};

export const validatePhone = (v: string) => {
  if (!v || !v.trim()) return '';
  if (!/^1[3-9]\d{9}$/.test(v.trim())) return '手机号格式不正确';
  return '';
};

export const validateRequired = (v: string, label: string) => {
  if (!v || !v.trim()) return `${label}不能为空`;
  return '';
};
