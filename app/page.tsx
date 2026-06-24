import HomePageClient from "./components/home/HomePageClient";

interface HomePageProps {
  searchParams: Promise<{
    noteId?: string | string[] | undefined;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams;
  const noteIdParam = resolvedSearchParams.noteId;
  const initialNoteId = Array.isArray(noteIdParam) ? noteIdParam[0] : noteIdParam;

  return <HomePageClient initialNoteId={initialNoteId} />;
}
