import { InMemoryRepository } from './InMemoryRepository';
import {
  User,
  Lesson,
  Pack,
  Curriculum,
  School,
  Organization,
  Review,
  Quiz,
  Progress,
  Bookmark,
  Version,
  IUserRepository,
  ILessonRepository,
  IPackRepository,
  ICurriculumRepository,
  ISchoolRepository,
  IOrganizationRepository,
  IReviewRepository,
  IQuizRepository,
  IProgressRepository,
  IBookmarkRepository,
  IVersionRepository,
  IAuthRepository,
  IAIProvider,
} from '@onebillionlearners/domain';
import { ILessonCache } from '../src/interfaces/ILessonCache';
import { LessonDTO } from '../src/dtos/LessonDTO';

export class FakeUserRepository extends InMemoryRepository<User> implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    return Array.from(this.store.values()).find(u => u.email === email) ?? null;
  }
}

export class FakeLessonRepository extends InMemoryRepository<Lesson> implements ILessonRepository {
  public findAllCallCount = 0;
  public findByIdCallCount = 0;
  public countCallCount = 0;

  async findAll(): Promise<Lesson[]> {
    this.findAllCallCount++;
    return super.findAll();
  }

  async findById(id: string): Promise<Lesson | null> {
    this.findByIdCallCount++;
    return super.findById(id);
  }

  async count(): Promise<number> {
    this.countCallCount++;
    return super.count();
  }

  async findByPack(packId: string): Promise<Lesson[]> {
    return (await this.findAll()).filter(l => l.packId === packId);
  }
}

export class FakePackRepository extends InMemoryRepository<Pack> implements IPackRepository {
  async findByCurriculum(curriculumId: string): Promise<Pack[]> {
    return (await this.findAll()).filter(p => p.curriculumId === curriculumId);
  }
}

export class FakeCurriculumRepository extends InMemoryRepository<Curriculum> implements ICurriculumRepository {
  async findBySchool(schoolId: string): Promise<Curriculum[]> {
    return (await this.findAll()).filter(c => c.schoolId === schoolId);
  }
  async findByStatus(status: 'draft' | 'published' | 'archived'): Promise<Curriculum[]> {
    return (await this.findAll()).filter(c => c.status === status);
  }
}

export class FakeSchoolRepository extends InMemoryRepository<School> implements ISchoolRepository {
  async findByOrganization(organizationId: string): Promise<School[]> {
    return (await this.findAll()).filter(s => s.organizationId === organizationId);
  }
}

export class FakeOrganizationRepository extends InMemoryRepository<Organization> implements IOrganizationRepository {
  async findByName(name: string): Promise<Organization[]> {
    return (await this.findAll()).filter(o => o.name === name);
  }
}

export class FakeReviewRepository extends InMemoryRepository<Review> implements IReviewRepository {
  async findByLesson(lessonId: string): Promise<Review[]> {
    return (await this.findAll()).filter(r => r.lessonId === lessonId);
  }
  async findByReviewer(reviewerId: string): Promise<Review[]> {
    return (await this.findAll()).filter(r => r.reviewerId === reviewerId);
  }
  async findPendingByLesson(lessonId: string): Promise<Review[]> {
    return (await this.findAll()).filter(r => r.lessonId === lessonId && r.status === 'pending');
  }
}

export class FakeQuizRepository extends InMemoryRepository<Quiz> implements IQuizRepository {
  async findByLesson(lessonId: string): Promise<Quiz[]> {
    return (await this.findAll()).filter(q => q.lessonId === lessonId);
  }
}

export class FakeProgressRepository extends InMemoryRepository<Progress> implements IProgressRepository {
  async findByUserAndLesson(userId: string, lessonId: string): Promise<Progress | null> {
    return (await this.findAll()).find(p => p.userId === userId && p.lessonId === lessonId) ?? null;
  }
  async findByUser(userId: string): Promise<Progress[]> {
    return (await this.findAll()).filter(p => p.userId === userId);
  }
}

export class FakeBookmarkRepository extends InMemoryRepository<Bookmark> implements IBookmarkRepository {
  async findByUser(userId: string): Promise<Bookmark[]> {
    return (await this.findAll()).filter(b => b.userId === userId);
  }
  async findByUserAndLesson(userId: string, lessonId: string): Promise<Bookmark | null> {
    return (await this.findAll()).find(b => b.userId === userId && b.lessonId === lessonId) ?? null;
  }
}

export class FakeVersionRepository extends InMemoryRepository<Version> implements IVersionRepository {
  async findByLesson(lessonId: string): Promise<Version[]> {
    return (await this.findAll()).filter(v => v.lessonId === lessonId);
  }
  async getLatestVersion(lessonId: string): Promise<Version | null> {
    const versions = await this.findByLesson(lessonId);
    if (versions.length === 0) return null;
    return versions.reduce((latest, v) => (v.versionNumber > latest.versionNumber ? v : latest));
  }
}

/** Minimal fake auth repository: signUp returns a User keyed by a fixed uid. */
export class FakeAuthRepository implements IAuthRepository {
  public nextUid = 'uid-1';
  private currentUser: User | null = null;

  async signUp(email: string, password: string, displayName: string, role: string): Promise<User> {
    const user = new User(this.nextUid, {
      email,
      displayName,
      role: role as User['role'],
      emailVerified: false,
    });
    this.currentUser = user;
    return user;
  }

  async signIn(email: string, password: string): Promise<User> {
    // Simulates FirebaseAuthRepository.signIn: no role is known here, so it
    // defaults to 'Student' just like the real implementation does.
    const user = new User(this.nextUid, {
      email,
      displayName: '',
      role: 'Student',
      emailVerified: false,
    });
    this.currentUser = user;
    return user;
  }

  async signOut(): Promise<void> {
    this.currentUser = null;
  }

  async getCurrentUser(): Promise<User | null> {
    return this.currentUser;
  }

  async updateUserProfile(): Promise<void> {}
}

export class FakeAIProvider implements IAIProvider {
  /** Overridable per-test so tests can exercise validation failure paths. */
  public structuredResponse: unknown = {
    title: 'Fake generated title',
    content: 'Fake generated content',
    objectives: ['Understand the fake topic'],
    language: 'en',
    quiz: {
      questions: [
        { question: 'Fake question?', options: ['A', 'B'], correctAnswer: 0 },
      ],
    },
  };

  async generateLessonContent(topic: string): Promise<string> {
    return `Generated content about ${topic}`;
  }
  async generateQuizQuestions(): Promise<any[]> {
    return [];
  }
  async explainConcept(concept: string): Promise<string> {
    return `Explanation of ${concept}`;
  }
  async generateStructuredLesson(): Promise<unknown> {
    return this.structuredResponse;
  }
}
export class FakeLessonCache implements ILessonCache {
  private store = new Map<string, LessonDTO>();
  /** Set to true in a test to simulate a broken cache (e.g. IndexedDB quota). */
  public failWrites = false;

  async cacheLesson(lesson: LessonDTO): Promise<void> {
    if (this.failWrites) throw new Error('Simulated cache write failure');
    // Store a shallow copy so tests can't mutate the cache via the object
    // reference they originally passed in.
    this.store.set(lesson.id, { ...lesson });
  }

  async getCachedLesson(lessonId: string): Promise<LessonDTO | null> {
    return this.store.get(lessonId) ?? null;
  }
}