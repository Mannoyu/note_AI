import HistoryPageClient from "@/app/components/history/HistoryPageClient";
import {
  parseHistoryAiFilter,
  parseHistorySearch,
  parseHistorySort,
  parseHistoryTimeFilter,
} from "@/app/components/history/historyFilters";

interface HistoryPageProps {
  searchParams: Promise<{
    q?: string | string[] | undefined;
    ai?: string | string[] | undefined;
    time?: string | string[] | undefined;
    sort?: string | string[] | undefined;
  }>;
}

export default async function HistoryPage({ searchParams }: HistoryPageProps) {
  const resolvedSearchParams = await searchParams;

  return (
    <HistoryPageClient
      initialSearch={parseHistorySearch(resolvedSearchParams.q)}
      initialAiFilter={parseHistoryAiFilter(resolvedSearchParams.ai)}
      initialTimeFilter={parseHistoryTimeFilter(resolvedSearchParams.time)}
      initialSort={parseHistorySort(resolvedSearchParams.sort)}
    />
  );
}
