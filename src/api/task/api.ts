/* eslint-disable @typescript-eslint/no-explicit-any */
import { axios } from "@/lib/axios";
import { PaginatedResponse, PaginationQuery } from "@/types/pagintaion";
import {
  CreateGrammarTaskPayload,
  Criterion,
  ScheduledTaskOverview,
  Task,
  TaskQuery,
} from "@/types/task";

export const createTask = async (
  payload: CreateGrammarTaskPayload | FormData,
) => {
  const { data } = await axios.post("/tasks", payload);
  return data;
};

export const updateTask = async (taskId: string, payload: FormData | Record<string, unknown>) => {
  const { data } = await axios.patch(`/tasks/${taskId}`, payload);
  return data;
};

export const addQuestions = async (taskId: string, questions: any[]) => {
  const { data } = await axios.post(`/tasks/${taskId}/questions`, {
    questions,
  });
  return data;
};

export const generateSpeech = async (
  text: string,
  voice: string,
  force = false,
  speed = 1,
  style: string = "normal",
) => {
  const { data } = await axios.post('/tasks/audio/generate', {
    text,
    voice,
    force,
    speed,
    style,
  });
  return data as { audioUrl: string; voice: string; modelRevision: string; cacheHit: boolean };
};

/** A conversation: each line in its own voice, returned as one recording. */
export const generateDialogue = async (
  lines: { text: string; voice: string }[],
  force = false,
  speed = 1,
  style: string = "normal",
) => {
  const { data } = await axios.post('/tasks/audio/dialogue', { lines, force, speed, style });
  return data as { audioUrl: string; voice: string; modelRevision: string; cacheHit: boolean };
};

/** Draft audio: WAV made by the server but not uploaded. The mock builder uploads it on save. */
export const generateDraftSpeech = async (text: string, voice: string, speed = 1, style = "normal") => {
  const { data } = await axios.post('/tasks/audio/generate', { text, voice, speed, style, draft: true }, { responseType: 'blob' });
  return data as Blob;
};

export const generateDraftDialogue = async (lines: { text: string; voice: string }[], speed = 1, style = "normal") => {
  const { data } = await axios.post('/tasks/audio/dialogue', { lines, speed, style, draft: true }, { responseType: 'blob' });
  return data as Blob;
};

export const getTaskWords = async (taskId: string, search?: string) => {
  const params = search ? { search } : {};
  const { data } = await axios.get(`/tasks/${taskId}/words`, { params });
  return data;
};

export const getTasks = async (params?: TaskQuery):Promise<PaginatedResponse<Task>> => {
  const { data } = await axios.get("/tasks", {
    params,
  });

  return data;
};
export const approveTask = async (taskId: string) => {
  const { data } = await axios.patch(`/tasks/${taskId}/approve`);
  return data;
};

export const rejectTask = async (taskId: string) => {
  const { data } = await axios.patch(`/tasks/${taskId}/reject`);
  return data;
}

export const getCriterion = async (
  params: PaginationQuery,
): Promise<PaginatedResponse<Criterion>> => {
  const { data } = await axios.get("/criteria",{
    params,
  });
  return data;
}

export const getTaskById = async (taskId: string) => {
  const { data } = await axios.get(`/tasks/${taskId}`);
  const details = data.readingContent || data.grammarContent;
  return {
    ...data,
    content: details?.content,
    entryType: details?.entryType,
    awardingBody: data.readingContent?.awardingBody,
    passMark: data.readingContent?.passMark,
    passLogic: data.readingContent?.passLogic,
  };
}

export const getAllScheduledTasks = async (params: PaginationQuery): Promise<PaginatedResponse<ScheduledTaskOverview>> => {
  const { data } = await axios.get("/tasks/scheduled", { params });
  return data;
}

export const deleteTask = async (taskId: string) => {
  const { data } = await axios.delete(`/tasks/${taskId}`);
  return data;
};
