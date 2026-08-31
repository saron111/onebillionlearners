import { IAuthRepository } from '@onebillionlearners/domain';
import { ILessonRepository } from '@onebillionlearners/domain';
import { IPackRepository } from '@onebillionlearners/domain';
import { IVersionRepository } from '@onebillionlearners/domain';
import { IReviewRepository } from '@onebillionlearners/domain';
import { IQuizRepository } from '@onebillionlearners/domain';
import { IProgressRepository } from '@onebillionlearners/domain';
import { IBookmarkRepository } from '@onebillionlearners/domain';
import { IOrganizationRepository } from '@onebillionlearners/domain';
import { ISchoolRepository } from '@onebillionlearners/domain';
import { ICurriculumRepository } from '@onebillionlearners/domain';
import { IUserRepository } from '@onebillionlearners/domain';
import { IAIProvider } from '@onebillionlearners/domain';
import { PlaceholderAIProvider } from '@onebillionlearners/infrastructure';
import { IndexedDBLessonCache } from '@onebillionlearners/infrastructure';
import { FirebaseAuthRepository } from '@onebillionlearners/infrastructure';
import { FirestoreLessonRepository } from '@onebillionlearners/infrastructure';
import { FirestorePackRepository } from '@onebillionlearners/infrastructure';
import { FirestoreVersionRepository } from '@onebillionlearners/infrastructure';
import { FirestoreReviewRepository } from '@onebillionlearners/infrastructure';
import { FirestoreQuizRepository } from '@onebillionlearners/infrastructure';
import { FirestoreProgressRepository } from '@onebillionlearners/infrastructure';
import { FirestoreBookmarkRepository } from '@onebillionlearners/infrastructure';
import { FirestoreOrganizationRepository } from '@onebillionlearners/infrastructure';
import { FirestoreSchoolRepository } from '@onebillionlearners/infrastructure';
import { FirestoreCurriculumRepository } from '@onebillionlearners/infrastructure';
import { FirestoreUserRepository } from '@onebillionlearners/infrastructure';

type Constructor<T = unknown> = new (...args: unknown[]) => T;
type Factory<T = unknown> = () => T;

class Container {
  private services = new Map<string, unknown>();
  private factories = new Map<string, Factory>();

  register<T>(name: string, instance: T): void {
    this.services.set(name, instance);
  }

  registerFactory<T>(name: string, factory: Factory<T>): void {
    this.factories.set(name, factory);
  }

  resolve<T>(name: string): T {
    if (this.services.has(name)) {
      return this.services.get(name) as T;
    }
    if (this.factories.has(name)) {
      const factory = this.factories.get(name) as Factory;
      const instance = factory();
      this.services.set(name, instance);
      return instance as T;
    }
    throw new Error(`Service ${name} not found`);
  }
}

export const container = new Container();

// Register repositories
container.register<IAuthRepository>('IAuthRepository', new FirebaseAuthRepository());
container.register<ILessonRepository>('ILessonRepository', new FirestoreLessonRepository());
container.register<IPackRepository>('IPackRepository', new FirestorePackRepository());
container.register<IVersionRepository>('IVersionRepository', new FirestoreVersionRepository());
container.register<IReviewRepository>('IReviewRepository', new FirestoreReviewRepository());
container.register<IQuizRepository>('IQuizRepository', new FirestoreQuizRepository());
container.register<IProgressRepository>('IProgressRepository', new FirestoreProgressRepository());
container.register<IBookmarkRepository>('IBookmarkRepository', new FirestoreBookmarkRepository());
container.register<IOrganizationRepository>('IOrganizationRepository', new FirestoreOrganizationRepository());
container.register<ISchoolRepository>('ISchoolRepository', new FirestoreSchoolRepository());
container.register<ICurriculumRepository>('ICurriculumRepository', new FirestoreCurriculumRepository());
container.register<IUserRepository>('IUserRepository', new FirestoreUserRepository());
container.register<IAIProvider>('IAIProvider', new PlaceholderAIProvider());
// Browser-only cache (backed by IndexedDB) used to make lesson reads
// survive going offline. See GetLessonForStudentUseCase / ILessonCache.
container.register('ILessonCache', new IndexedDBLessonCache());

// Import auth use cases
import { SignUpUseCase } from './use-cases/auth/SignUpUseCase';
import { SignInUseCase } from './use-cases/auth/SignInUseCase';
import { SignOutUseCase } from './use-cases/auth/SignOutUseCase';
import { GetCurrentUserUseCase } from './use-cases/auth/GetCurrentUserUseCase';

container.register('SignUpUseCase', new SignUpUseCase(
  container.resolve('IAuthRepository'),
  container.resolve('IUserRepository')
));
container.register('SignInUseCase', new SignInUseCase(
  container.resolve('IAuthRepository'),
  container.resolve('IUserRepository')
));
container.register('SignOutUseCase', new SignOutUseCase(container.resolve('IAuthRepository')));
container.register('GetCurrentUserUseCase', new GetCurrentUserUseCase(
  container.resolve('IAuthRepository'),
  container.resolve('IUserRepository')
));

// Import authoring use cases
import { CreateLessonUseCase } from './use-cases/authoring/CreateLessonUseCase';
import { UpdateLessonUseCase } from './use-cases/authoring/UpdateLessonUseCase';
import { GenerateAIForLessonUseCase } from './use-cases/authoring/GenerateAIForLessonUseCase';
import { SubmitLessonForReviewUseCase } from './use-cases/authoring/SubmitLessonForReviewUseCase';
import { ApproveLessonReviewUseCase } from './use-cases/authoring/ApproveLessonReviewUseCase';
import { RejectLessonReviewUseCase } from './use-cases/authoring/RejectLessonReviewUseCase';
import { CreateVersionUseCase } from './use-cases/authoring/CreateVersionUseCase';
import { CreatePackUseCase } from './use-cases/authoring/CreatePackUseCase';
import { UpdatePackUseCase } from './use-cases/authoring/UpdatePackUseCase';
import { AddLessonToPackUseCase } from './use-cases/authoring/AddLessonToPackUseCase';
import { GetPendingReviewsUseCase } from './use-cases/authoring/GetPendingReviewsUseCase';
import { GetLessonForEditUseCase } from './use-cases/authoring/GetLessonForEditUseCase';

container.register('CreateLessonUseCase', new CreateLessonUseCase(
  container.resolve('ILessonRepository'),
  container.resolve('IAIProvider')
));
container.register('UpdateLessonUseCase', new UpdateLessonUseCase(
  container.resolve('ILessonRepository')
));
container.register('GenerateAIForLessonUseCase', new GenerateAIForLessonUseCase(
  container.resolve('ILessonRepository'),
  container.resolve('IAIProvider'),
  container.resolve('IQuizRepository')
));
container.register('SubmitLessonForReviewUseCase', new SubmitLessonForReviewUseCase(
  container.resolve('ILessonRepository'),
  container.resolve('IReviewRepository')
));
container.register('ApproveLessonReviewUseCase', new ApproveLessonReviewUseCase(
  container.resolve('ILessonRepository'),
  container.resolve('IReviewRepository')
));
container.register('RejectLessonReviewUseCase', new RejectLessonReviewUseCase(
  container.resolve('ILessonRepository'),
  container.resolve('IReviewRepository')
));
container.register('CreateVersionUseCase', new CreateVersionUseCase(
  container.resolve('ILessonRepository'),
  container.resolve('IVersionRepository')
));
container.register('CreatePackUseCase', new CreatePackUseCase(
  container.resolve('IPackRepository'),
  container.resolve('ICurriculumRepository')
));
container.register('UpdatePackUseCase', new UpdatePackUseCase(
  container.resolve('IPackRepository')
));
container.register('AddLessonToPackUseCase', new AddLessonToPackUseCase(
  container.resolve('IPackRepository'),
  container.resolve('ILessonRepository')
));
container.register('GetPendingReviewsUseCase', new GetPendingReviewsUseCase(
  container.resolve('IReviewRepository')
));
container.register('GetLessonForEditUseCase', new GetLessonForEditUseCase(
  container.resolve('ILessonRepository')
));

// Import learning use cases
import { GetLessonForStudentUseCase } from './use-cases/learning/GetLessonForStudentUseCase';
import { GetQuizForLessonUseCase } from './use-cases/learning/GetQuizForLessonUseCase';
import { SubmitQuizUseCase } from './use-cases/learning/SubmitQuizUseCase';
import { GetStudentProgressUseCase } from './use-cases/learning/GetStudentProgressUseCase';
import { BookmarkLessonUseCase } from './use-cases/learning/BookmarkLessonUseCase';
import { UnbookmarkLessonUseCase } from './use-cases/learning/UnbookmarkLessonUseCase';
import { GetBookmarksUseCase } from './use-cases/learning/GetBookmarksUseCase';
import { GetStudentDashboardUseCase } from './use-cases/learning/GetStudentDashboardUseCase';

container.register('GetLessonForStudentUseCase', new GetLessonForStudentUseCase(
  container.resolve('ILessonRepository'),
  container.resolve('ILessonCache')
));
container.register('GetQuizForLessonUseCase', new GetQuizForLessonUseCase(
  container.resolve('IQuizRepository')
));
container.register('SubmitQuizUseCase', new SubmitQuizUseCase(
  container.resolve('IQuizRepository'),
  container.resolve('IProgressRepository')
));
container.register('GetStudentProgressUseCase', new GetStudentProgressUseCase(
  container.resolve('IProgressRepository')
));
container.register('BookmarkLessonUseCase', new BookmarkLessonUseCase(
  container.resolve('ILessonRepository'),
  container.resolve('IBookmarkRepository')
));
container.register('UnbookmarkLessonUseCase', new UnbookmarkLessonUseCase(
  container.resolve('IBookmarkRepository')
));
container.register('GetBookmarksUseCase', new GetBookmarksUseCase(
  container.resolve('IBookmarkRepository')
));
container.register('GetStudentDashboardUseCase', new GetStudentDashboardUseCase(
  container.resolve('IProgressRepository'),
  container.resolve('ILessonRepository'),
  container.resolve('IBookmarkRepository')
));

// Import admin use cases
import { CreateOrganizationUseCase } from './use-cases/admin/CreateOrganizationUseCase';
import { CreateSchoolUseCase } from './use-cases/admin/CreateSchoolUseCase';
import { CreateCurriculumUseCase } from './use-cases/admin/CreateCurriculumUseCase';
import { GetAnalyticsUseCase } from './use-cases/admin/GetAnalyticsUseCase';

container.register('CreateOrganizationUseCase', new CreateOrganizationUseCase(
  container.resolve('IOrganizationRepository')
));
container.register('CreateSchoolUseCase', new CreateSchoolUseCase(
  container.resolve('ISchoolRepository'),
  container.resolve('IOrganizationRepository')
));
container.register('CreateCurriculumUseCase', new CreateCurriculumUseCase(
  container.resolve('ICurriculumRepository'),
  container.resolve('ISchoolRepository')
));
container.register('GetAnalyticsUseCase', new GetAnalyticsUseCase(
  container.resolve('IProgressRepository'),
  container.resolve('ILessonRepository'),
  container.resolve('IUserRepository')
));

// Export all use cases for external usage
export {
  SignUpUseCase,
  SignInUseCase,
  SignOutUseCase,
  GetCurrentUserUseCase,
  CreateLessonUseCase,
  UpdateLessonUseCase,
  GenerateAIForLessonUseCase,
  SubmitLessonForReviewUseCase,
  ApproveLessonReviewUseCase,
  RejectLessonReviewUseCase,
  GetPendingReviewsUseCase,
  GetLessonForEditUseCase,
  CreateVersionUseCase,
  CreatePackUseCase,
  UpdatePackUseCase,
  AddLessonToPackUseCase,
  GetLessonForStudentUseCase,
  GetQuizForLessonUseCase,
  SubmitQuizUseCase,
  GetStudentProgressUseCase,
  BookmarkLessonUseCase,
  UnbookmarkLessonUseCase,
  GetBookmarksUseCase,
  GetStudentDashboardUseCase,
  CreateOrganizationUseCase,
  CreateSchoolUseCase,
  CreateCurriculumUseCase,
  GetAnalyticsUseCase,
};