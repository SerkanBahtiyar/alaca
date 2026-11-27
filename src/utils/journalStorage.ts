
import AsyncStorage from '@react-native-async-storage/async-storage';

export type JournalEntry = {
  id: string;
  title: string;
  content: string;
  date: string;
  createdAt: string;
  mood?: string;
  isFavorite?: boolean;
};

const STORAGE_KEY = '@alaca_journals';

export async function getJournals(): Promise<JournalEntry[]> {
  try {
    const storedJournals = await AsyncStorage.getItem(STORAGE_KEY);

    if (!storedJournals) {
      return [];
    }

    return JSON.parse(storedJournals) as JournalEntry[];
  } catch (error) {
    console.error('Günlükler okunamadı:', error);
    return [];
  }
}

export async function saveJournal(
  journal: JournalEntry
): Promise<void> {
  const journals = await getJournals();

  const updatedJournals = [journal, ...journals];

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedJournals)
  );
}
export async function updateJournal(
  updatedJournal: JournalEntry
): Promise<void> {
  const journals = await getJournals();

  const updatedJournals = journals.map((journal) =>
    journal.id === updatedJournal.id
      ? updatedJournal
      : journal
  );

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedJournals)
  );
}
export async function deleteJournal(id: string): Promise<void> {
  const journals = await getJournals();

  const updatedJournals = journals.filter(
    (journal) => journal.id !== id
  );

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedJournals)
  );
}