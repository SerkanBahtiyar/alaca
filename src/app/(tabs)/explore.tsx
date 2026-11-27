
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getJournals, JournalEntry } from '../../utils/journalStorage';

const COLORS = {
  background: '#F4EFE7',
  espresso: '#30251F',
  champagne: '#B69A70',
  muted: '#95877A',
  border: '#E8DED1',
  burgundy: '#773D46',
  card: '#FBF8F3',
};

export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<JournalEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      getJournals().then((journals) => {
        setFavorites(journals.filter((journal) => journal.isFavorite));
      });
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.brand}>ALACA.</Text>
        <Text style={styles.subtitle}>KİŞİSEL GÜNLÜK</Text>

        <View style={styles.headingContainer}>
          <Text style={styles.heading}>Favorilerim</Text>
          <Text style={styles.description}>
            Kalbinde saklamak istediklerin.
          </Text>
        </View>

        {favorites.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyHeart}>♡</Text>
            <Text style={styles.emptyTitle}>
              Henüz favorin yok
            </Text>
            <Text style={styles.emptyDescription}>
              Beğendiğin günlükleri kalbe dokunarak burada biriktirebilirsin.
            </Text>
          </View>
        ) : (
          <View style={styles.journalList}>
            {favorites.map((journal) => (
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
                <View style={styles.cardTop}>
                  <Text style={styles.journalDate}>{journal.date}</Text>
                  <Text style={styles.heart}>♥</Text>
                </View>
                <Text style={styles.journalTitle}>{journal.title}</Text>
                <Text style={styles.journalPreview} numberOfLines={2}>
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
    padding: 24,
    paddingTop: 20,
    flexGrow: 1,
  },
  brand: {
    color: COLORS.espresso,
    fontSize: 27,
    fontWeight: '700',
    letterSpacing: 3,
  },
  subtitle: {
    color: COLORS.champagne,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 4,
  },
  headingContainer: {
    marginTop: 42,
    marginBottom: 26,
  },
  heading: {
    color: COLORS.espresso,
    fontSize: 30,
    fontWeight: '600',
  },
  description: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 8,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    marginTop: 12,
  },
  emptyHeart: {
    color: COLORS.champagne,
    fontSize: 42,
    marginBottom: 12,
  },
  emptyTitle: {
    color: COLORS.espresso,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
  },
  journalList: {
    gap: 14,
  },
  journalCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 18,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  journalDate: {
    color: COLORS.champagne,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heart: {
    color: COLORS.burgundy,
    fontSize: 18,
  },
  journalTitle: {
    color: COLORS.espresso,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  journalPreview: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
  },
});
