import { apiClient } from './apiClient';

export type Photo = { name?: string; data?: string };

export async function lookupPhotos(keys: string[]): Promise<Record<string, Photo>> {
  return (await apiClient.post('api/photos/lookup', keys)).data;
}
