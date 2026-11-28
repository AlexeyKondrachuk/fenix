import { api } from "./api";
import type { Block } from "../lib/articles";

export const articlesApi = api.injectEndpoints({
  endpoints: build => ({
    createArticle: build.mutation<{ id: string }, void>({
      query: () => ({ url: "articles", method: "POST", body: { create: true } }),
    }),
    saveArticle: build.mutation<{ id: string; slug: string | null }, { id: string; title: string; slug: string; author: string; blocks: Block[]; published: boolean; categoryId: string | null; seoTitle: string; seoDescription: string }>({
      query: body => ({ url: "articles", method: "POST", body }),
    }),
    uploadArticleMedia: build.mutation<{ file: string }, { id: string; file: File; contentType: string }>({
      query: ({ id, file, contentType }) => ({
        url: "articles", params: { id }, method: "POST",
        headers: { "Content-Type": contentType }, body: file,
      }),
    }),
  }),
});

export const { useCreateArticleMutation, useSaveArticleMutation, useUploadArticleMediaMutation } = articlesApi;
