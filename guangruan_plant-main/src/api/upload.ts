import client from './client';

export const uploadApi = {
  upload: (file: File, dir: string = 'general') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('dir', dir);
    return client.post<string>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
