import { useQuery } from "@tanstack/react-query";
import { listMockTests } from "./api";

export const MOCK_TESTS_KEY = ["mock-tests"];

// Admin list: shows the cached list at once and refreshes it in the background.
export const useGetMockTests = () =>
  useQuery({
    queryKey: MOCK_TESTS_KEY,
    queryFn: listMockTests,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });
