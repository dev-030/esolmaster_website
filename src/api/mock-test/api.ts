/* eslint-disable @typescript-eslint/no-explicit-any */
import { axios } from "@/lib/axios";

export type MockSkill = "LISTENING" | "READING" | "WRITING" | "SPEAKING";
export type MockLevel = "ENTRY1" | "ENTRY2" | "ENTRY3" | "LEVEL1" | "LEVEL2";
export type MockAwardingBody = "ESB" | "ASCENTIS" | "GATEWAY" | "TRINITY";
export type MockStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface MockSectionPayload {
  skill: MockSkill;
  title: string;
  instructions?: string;
  timeLimit?: number;
  marks?: number;
  taskId?: string;
  content?: Record<string, unknown>;
}

export interface MockTestPayload {
  title: string;
  description?: string;
  entryType: MockLevel;
  awardingBody?: MockAwardingBody;
  durationMinutes: number;
  passMark?: number;
  sections: MockSectionPayload[];
}

export interface MockActivity {
  id: string;
  title: string;
  type: MockSkill;
  _count: { questions: number };
}

export interface MockSection extends Omit<MockSectionPayload, "content"> {
  id: string;
  order: number;
  task?: {
    id: string;
    title: string;
    type: MockSkill;
    status: string;
    _count: { questions: number };
  } | null;
  content?: Record<string, any> | null;
}

export interface MockTest extends Omit<MockTestPayload, "sections"> {
  id: string;
  status: MockStatus;
  sections: MockSection[];
  createdAt?: string;
  updatedAt?: string;
}

export const listMockTests = async (): Promise<MockTest[]> => {
  const { data } = await axios.get("/mock-tests");
  return data;
};

export const getMockActivities = async (skill: MockSkill): Promise<MockActivity[]> => {
  const { data } = await axios.get("/mock-tests/activities", { params: { skill } });
  return data;
};

export const createMockTest = async (payload: MockTestPayload): Promise<MockTest> => {
  const { data } = await axios.post("/mock-tests", payload);
  return data;
};

export const updateMockTest = async (id: string, payload: MockTestPayload): Promise<MockTest> => {
  const { data } = await axios.patch(`/mock-tests/${id}`, payload);
  return data;
};

export const publishMockTest = async (id: string): Promise<MockTest> => {
  const { data } = await axios.patch(`/mock-tests/${id}/publish`);
  return data;
};

export const unpublishMockTest = async (id: string): Promise<MockTest> => {
  const { data } = await axios.patch(`/mock-tests/${id}/unpublish`);
  return data;
};

export const deleteMockTest = async (id: string) => {
  await axios.delete(`/mock-tests/${id}`);
};

export const archiveMockTest = async (id: string): Promise<MockTest> => {
  const { data } = await axios.patch(`/mock-tests/${id}/archive`);
  return data;
};

export const restoreMockTest = async (id: string): Promise<MockTest> => {
  const { data } = await axios.patch(`/mock-tests/${id}/restore`);
  return data;
};

// ---- Learner ---------------------------------------------------------------

export interface PublishedMock {
  id: string;
  title: string;
  description: string | null;
  entryType: MockLevel;
  awardingBody: MockAwardingBody | null;
  durationMinutes: number;
  passMark: number | null;
  sections: { skill: MockSkill; order: number }[];
}

export type MockSectionResult = {
  sectionId: string;
  skill: MockSkill;
  title: string;
  marks: number;
  earned: number;
  percentage: number;
};

export type MockAward = {
  award: "READING" | "WRITING" | "SPEAKING_LISTENING";
  marks: number;
  earned: number;
  percentage: number;
  passed: boolean;
};

export interface MockAttemptPayload {
  id: string;
  status: "IN_PROGRESS" | "COMPLETED";
  score: number;
  percentage: number | null;
  isPassed: boolean;
  startedAt: string;
  completedAt: string | null;
  expiresAt: string;
  remainingSeconds: number;
  sectionResults?: MockSectionResult[];
  awards?: MockAward[];
  mockTest: {
    id: string;
    title: string;
    description: string | null;
    entryType: MockLevel;
    awardingBody: MockAwardingBody | null;
    durationMinutes: number;
    passMark: number | null;
    sections: any[];
  };
}

export const getPublishedMocks = async (): Promise<PublishedMock[]> => {
  const { data } = await axios.get("/mock-tests/published");
  return data;
};

export const startMockAttempt = async (mockTestId: string): Promise<MockAttemptPayload> => {
  const { data } = await axios.post(`/mock-tests/${mockTestId}/start`);
  return data;
};

export const getMockAttempt = async (attemptId: string): Promise<MockAttemptPayload> => {
  const { data } = await axios.get(`/mock-tests/attempts/${attemptId}`);
  return data;
};

export const saveMockAnswer = async (
  attemptId: string,
  payload: { sectionId: string; questionId?: string; answerData?: unknown },
) => {
  const { data } = await axios.post(`/mock-tests/attempts/${attemptId}/answer`, payload);
  return data as { saved: boolean };
};

// Admin builder: marks a preview with the learner rules; nothing is saved and writing/speaking are not AI-marked.
export const previewMockResult = async (payload: {
  title: string;
  passMark?: number;
  sections: { id: string; skill: string; title: string; questions: any[] }[];
  answers: Record<string, unknown>;
}) => {
  const { data } = await axios.post(`/mock-tests/preview-result`, payload);
  return data as MockAttemptPayload;
};

// Admin builder: uploads a reading-text picture and returns its address.
export const uploadMockImage = async (file: File) => {
  const form = new FormData();
  form.append("file", file);
  const { data } = await axios.post(`/mock-tests/images`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data as { url: string };
};

/** Uploads generated audio when the mock is saved; it is stored as a small MP3. */
export const uploadMockAudio = async (audio: Blob) => {
  const form = new FormData();
  form.append("file", audio, "audio.wav");
  const { data } = await axios.post(`/mock-tests/audio`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data as { url: string };
};

export const uploadMockSpeaking = async (
  attemptId: string,
  sectionId: string,
  audio: Blob,
  questionId?: string,
) => {
  const form = new FormData();
  form.append("sectionId", sectionId);
  if (questionId) form.append("questionId", questionId);
  form.append("audio", audio, "speaking.wav");
  const { data } = await axios.post(`/mock-tests/attempts/${attemptId}/speaking`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data as { saved: boolean };
};

export const submitMockAttempt = async (attemptId: string): Promise<MockAttemptPayload> => {
  const { data } = await axios.post(`/mock-tests/attempts/${attemptId}/submit`);
  return data;
};
