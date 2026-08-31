import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { app } from '@onebillionlearners/config';

export class StorageAdapter {
  private storage = getStorage(app);

  async uploadFile(path: string, file: File | Blob): Promise<string> {
    const storageRef = ref(this.storage, path);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  }

  async getDownloadURL(path: string): Promise<string> {
    const storageRef = ref(this.storage, path);
    return await getDownloadURL(storageRef);
  }

  async deleteFile(path: string): Promise<void> {
    const storageRef = ref(this.storage, path);
    await deleteObject(storageRef);
  }

  async listFiles(prefix: string): Promise<string[]> {
    const storageRef = ref(this.storage, prefix);
    const result = await listAll(storageRef);
    return result.items.map(item => item.fullPath);
  }

  async uploadLessonAsset(lessonId: string, file: File, fileName: string): Promise<string> {
    const path = `lessons/${lessonId}/${fileName}`;
    return this.uploadFile(path, file);
  }

  async uploadUserAvatar(userId: string, file: File): Promise<string> {
    const path = `users/${userId}/avatar`;
    return this.uploadFile(path, file);
  }
}
