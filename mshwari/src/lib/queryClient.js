import { QueryClient } from "@tanstack/react-query";

// يُنشأ خارج أي Component حتى لا يُعاد إنشاؤه (ويتدمّر الكاش) مع كل Render
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // دقيقة: البيانات تعتبر Fresh
      gcTime: 1000 * 60 * 10,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
