import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getCountFromServer,
  DocumentData,
  QueryConstraint
} from 'firebase/firestore';
import { app } from '@onebillionlearners/config';
import { BaseEntity } from '@onebillionlearners/domain';
import { IRepository } from '@onebillionlearners/domain';

export abstract class FirestoreRepository<T extends BaseEntity> implements IRepository<T> {
  protected db = getFirestore(app);
  protected abstract collectionName: string;
  protected abstract fromFirestore(data: DocumentData, id: string): T;
  protected abstract toFirestore(entity: T): DocumentData;

  async findById(id: string): Promise<T | null> {
    const docRef = doc(this.db, this.collectionName, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return this.fromFirestore(docSnap.data(), docSnap.id);
  }

  async findAll(): Promise<T[]> {
    const colRef = collection(this.db, this.collectionName);
    const snapshot = await getDocs(colRef);
    return snapshot.docs.map(doc => this.fromFirestore(doc.data(), doc.id));
  }

  async count(): Promise<number> {
    const colRef = collection(this.db, this.collectionName);
    const snapshot = await getCountFromServer(colRef);
    return snapshot.data().count;
  }

  async save(entity: T): Promise<void> {
    const docRef = doc(this.db, this.collectionName, entity.id);
    await setDoc(docRef, this.toFirestore(entity));
  }

  async update(entity: T): Promise<void> {
    const docRef = doc(this.db, this.collectionName, entity.id);
    await updateDoc(docRef, this.toFirestore(entity));
  }

  async delete(id: string): Promise<void> {
    const docRef = doc(this.db, this.collectionName, id);
    await deleteDoc(docRef);
  }

  protected async queryConstraints(constraints: QueryConstraint[]): Promise<T[]> {
    const colRef = collection(this.db, this.collectionName);
    const q = query(colRef, ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => this.fromFirestore(doc.data(), doc.id));
  }
}