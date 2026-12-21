import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { bookmarks, paperDownloads, quizAttempts, studyGoals, users } from './schema.ts';

export interface ProfileUpdateInput {
  fullName: string;
  educationStage: string;
  preferredStream: string;
  targetExam: string;
  stateName: string;
}

export function isPrimaryAdminEmail(email: string): boolean {
  const configured = (process.env.ADMIN_EMAIL || 'p.saikumarip7@gmail.com').trim().toLowerCase();
  return Boolean(email && email.trim().toLowerCase() === configured);
}

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const shouldBePrimaryAdmin = isPrimaryAdminEmail(email);
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing.length > 0) {
      const record = existing[0];
      if (shouldBePrimaryAdmin && record.role !== 'admin') {
        const promoted = await db
          .update(users)
          .set({ role: 'admin', updatedAt: new Date() })
          .where(eq(users.id, record.id))
          .returning();
        return promoted[0];
      }
      return record;
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        role: shouldBePrimaryAdmin ? 'admin' : 'student',
        fullName: displayName || '',
        educationStage: 'After 10th',
        preferredStream: 'MPC',
        targetExam: 'JEE Main',
        stateName: 'Telangana',
        profileCompleted: false,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed (getOrCreateUser):', error);
    throw new Error('Unable to load student account. Please try again.', { cause: error });
  }
}

export async function updateUserProfile(uid: string, email: string, input: ProfileUpdateInput) {
  try {
    const user = await getOrCreateUser(uid, email, input.fullName);
    const result = await db
      .update(users)
      .set({
        fullName: input.fullName.trim(),
        educationStage: input.educationStage,
        preferredStream: input.preferredStream,
        targetExam: input.targetExam,
        stateName: input.stateName,
        profileCompleted: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed (updateUserProfile):', error);
    throw new Error('Unable to update student profile. Please try again.', { cause: error });
  }
}

export async function getUserDashboardData(uid: string, email: string, displayName?: string) {
  try {
    const user = await getOrCreateUser(uid, email, displayName);
    const [userBookmarks, userGoals, userDownloads, userQuizAttempts] = await Promise.all([
      db
        .select()
        .from(bookmarks)
        .where(eq(bookmarks.userId, user.id))
        .orderBy(desc(bookmarks.createdAt)),
      db
        .select()
        .from(studyGoals)
        .where(eq(studyGoals.userId, user.id))
        .orderBy(desc(studyGoals.createdAt)),
      db
        .select()
        .from(paperDownloads)
        .where(eq(paperDownloads.userId, user.id))
        .orderBy(desc(paperDownloads.downloadedAt))
        .limit(25),
      db
        .select()
        .from(quizAttempts)
        .where(eq(quizAttempts.userId, user.id))
        .orderBy(desc(quizAttempts.attemptedAt))
        .limit(30),
    ]);

    return {
      user,
      bookmarks: userBookmarks,
      studyGoals: userGoals,
      paperDownloads: userDownloads,
      quizAttempts: userQuizAttempts,
    };
  } catch (error) {
    console.error('Database query failed (getUserDashboardData):', error);
    throw new Error('Unable to load dashboard data. Please try again.', { cause: error });
  }
}

export async function toggleBookmark(
  uid: string,
  email: string,
  payload: { itemType: string; itemId: string; title: string; subtitle: string }
) {
  try {
    const user = await getOrCreateUser(uid, email);
    const existing = await db
      .select()
      .from(bookmarks)
      .where(
        and(
          eq(bookmarks.userId, user.id),
          eq(bookmarks.itemType, payload.itemType),
          eq(bookmarks.itemId, payload.itemId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      await db.delete(bookmarks).where(eq(bookmarks.id, existing[0].id));
      return { saved: false, id: existing[0].id };
    }

    const inserted = await db
      .insert(bookmarks)
      .values({
        userId: user.id,
        itemType: payload.itemType,
        itemId: payload.itemId,
        title: payload.title,
        subtitle: payload.subtitle,
      })
      .returning();

    return { saved: true, bookmark: inserted[0] };
  } catch (error) {
    console.error('Database query failed (toggleBookmark):', error);
    throw new Error('Unable to update bookmark. Please try again.', { cause: error });
  }
}

export async function deleteBookmarkById(uid: string, email: string, bookmarkId: number) {
  try {
    const user = await getOrCreateUser(uid, email);
    await db
      .delete(bookmarks)
      .where(and(eq(bookmarks.id, bookmarkId), eq(bookmarks.userId, user.id)));
  } catch (error) {
    console.error('Database query failed (deleteBookmarkById):', error);
    throw new Error('Unable to remove bookmark. Please try again.', { cause: error });
  }
}

export async function createStudyGoal(
  uid: string,
  email: string,
  payload: { title: string; examTag: string; dueDate: string }
) {
  try {
    const user = await getOrCreateUser(uid, email);
    const inserted = await db
      .insert(studyGoals)
      .values({
        userId: user.id,
        title: payload.title.trim(),
        examTag: payload.examTag.trim() || 'General',
        dueDate: payload.dueDate.trim(),
        completed: false,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed (createStudyGoal):', error);
    throw new Error('Unable to save study goal. Please try again.', { cause: error });
  }
}

export async function updateStudyGoalStatus(
  uid: string,
  email: string,
  goalId: number,
  completed: boolean
) {
  try {
    const user = await getOrCreateUser(uid, email);
    const updated = await db
      .update(studyGoals)
      .set({ completed })
      .where(and(eq(studyGoals.id, goalId), eq(studyGoals.userId, user.id)))
      .returning();
    return updated[0] || null;
  } catch (error) {
    console.error('Database query failed (updateStudyGoalStatus):', error);
    throw new Error('Unable to update study goal. Please try again.', { cause: error });
  }
}

export async function deleteStudyGoalById(uid: string, email: string, goalId: number) {
  try {
    const user = await getOrCreateUser(uid, email);
    await db
      .delete(studyGoals)
      .where(and(eq(studyGoals.id, goalId), eq(studyGoals.userId, user.id)));
  } catch (error) {
    console.error('Database query failed (deleteStudyGoalById):', error);
    throw new Error('Unable to delete study goal. Please try again.', { cause: error });
  }
}

export async function recordPaperDownload(
  uid: string,
  email: string,
  payload: { paperId: string; paperTitle: string; examName: string }
) {
  try {
    const user = await getOrCreateUser(uid, email);
    const inserted = await db
      .insert(paperDownloads)
      .values({
        userId: user.id,
        paperId: payload.paperId,
        paperTitle: payload.paperTitle,
        examName: payload.examName,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed (recordPaperDownload):', error);
    throw new Error('Unable to log paper download. Please try again.', { cause: error });
  }
}

export async function recordQuizAttempt(
  uid: string,
  email: string,
  payload: {
    quizId: string;
    quizTitle: string;
    boardCode: string;
    classLevel: string;
    subjectName: string;
    score: number;
    totalQuestions: number;
    accuracyPercent: number;
    sourceType: string;
  }
) {
  try {
    const user = await getOrCreateUser(uid, email);
    const inserted = await db
      .insert(quizAttempts)
      .values({
        userId: user.id,
        quizId: payload.quizId,
        quizTitle: payload.quizTitle,
        boardCode: payload.boardCode,
        classLevel: payload.classLevel,
        subjectName: payload.subjectName,
        score: payload.score,
        totalQuestions: payload.totalQuestions,
        accuracyPercent: payload.accuracyPercent,
        sourceType: payload.sourceType || 'Board-Pattern Practice',
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed (recordQuizAttempt):', error);
    throw new Error('Unable to save quiz attempt. Please try again.', { cause: error });
  }
}
