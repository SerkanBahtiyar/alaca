
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    getJournals,
    JournalEntry,
} from '../utils/journalStorage';

const COLORS = {
  background: '#F4EFE7',
  espresso: '#30251F',
  champagne: '#B69A70',
  burgundy: '#773D46',
  muted: '#95877A',
  card: '#FBF8F3',
  border: '#E8DED1',
};

export default function DayJournalsScreen() {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date: string }>();

  const [journals, setJournals] = useState<JournalEntry[]>([]);

  useEffect(() => {
    const loadJournals = async () => {
      const allJournals = await getJournals();

      const selectedJournals = allJournals
        .filter((journal) => {
          const journalDate = new Date(journal.createdAt);

          const year = journalDate.getFullYear();
          const month = String(journalDate.getMonth() + 1).padStart(2, '0');
          const day = String(journalDate.getDate()).padStart(2, '0');

          return `${year}-${month}-${day}` === date;
        })
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );

      setJournals(selectedJournals);
    };

    loadJournals();
  }, [date]);

  const displayDate = date
    ? new Date(`${date}T12:00:00`).toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>‹ Geri</Text>
        </Pressable>

        <Text style={styles.subtitle}>ALACA · GÜNLÜK ARŞİVİ</Text>

        <Text style={styles.title}>{displayDate}</Text>

        <Text style={styles.description}>
          Bu tarihte yazdığın günlükler
        </Text>

        <Text style={styles.count}>
          {journals.length} KAYIT
        </Text>

        {journals.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Bu tarihte günlük bulunamadı.
            </Text>
          </View>
        ) : (
          <View style={styles.journalList}>
            {journals.map((journal) => (
              <Pressable
                key={journal.id}
                style={styles.journalCard}
                onPress={() =>
                  router.push({
                    pathname: '/journal-detail',
                    params: { id: journal.id },
                  })
                }
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.journalTime}>
                    {new Date(journal.createdAt).toLocaleTimeString(
                      'tr-TR',
                      {
                        hour: '2-digit',
                        minute: '2-digit',
                      }
                    )}
                  </Text>

                  <Text style={styles.arrow}>›</Text>
                </View>

                <Text style={styles.journalTitle}>
                  {journal.title}
                </Text>

                {journal.mood ? (
                  <Text style={styles.mood}>
                    {journal.mood}
                  </Text>
                ) : null}

                <Text style={styles.preview} numberOfLines={2}>
                  {journal.content}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 25,
    paddingBottom: 40,
  },
  backButton: {
    marginBottom: 35,
  },
  backText: {
    color: COLORS.champagne,
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    color: COLORS.champagne,
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '700',
  },
  title: {
    color: COLORS.espresso,
    fontSize: 30,
    fontWeight: '600',
    marginTop: 12,
  },
  description: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 8,
  },
  count: {
    color: COLORS.burgundy,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 30,
    marginBottom: 15,
  },
  journalList: {
    gap: 12,
  },
  journalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  journalTime: {
    color: COLORS.champagne,
    fontSize: 11,
    fontWeight: '600',
  },
  arrow: {
    color: COLORS.champagne,
    fontSize: 23,
  },
  journalTitle: {
    color: COLORS.espresso,
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
  },
  mood: {
    color: COLORS.burgundy,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 7,
  },
  preview: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'center',
  },
});
