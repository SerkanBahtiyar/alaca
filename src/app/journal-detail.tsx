
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  deleteJournal,
  getJournals,
  JournalEntry,
  updateJournal,
} from '../utils/journalStorage';

const MOOD_EMOJIS: Record<string, string> = {
  Mutlu: '😊',
  Huzurlu: '😌',
  Üzgün: '😔',
  Yorgun: '😴',
  Heyecanlı: '🤩',
  Kararsız: '😐',
};

const COLORS = {
  background: '#F4EFE7',
  espresso: '#30251F',
  champagne: '#B69A70',
  muted: '#95877A',
  border: '#E8DED1',
  burgundy: '#773D46',
  card: '#FBF8F3',
};

export default function JournalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [journal, setJournal] = useState<JournalEntry | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    getJournals().then((journals) => {
      const found = journals.find((item) => item.id === id);
      setJournal(found ?? null);
    });
  }, [id]);

  const handleFavorite = async () => {
    if (!journal) return;

    const updatedJournal = {
      ...journal,
      isFavorite: !journal.isFavorite,
    };

    try {
      await updateJournal(updatedJournal);
      setJournal(updatedJournal);
    } catch {
      Alert.alert('Hata', 'Favori durumu güncellenemedi.');
    }
  };

  const handleDelete = () => {
    if (!journal) return;

    setMenuVisible(false);

    Alert.alert(
      'Günlüğü Sil',
      'Bu günlüğü silmek istediğine emin misin? Bu işlem geri alınamaz.',
      [
        {
          text: 'Vazgeç',
          style: 'cancel',
        },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteJournal(journal.id);
              router.back();
            } catch {
              Alert.alert('Hata', 'Günlük silinemedi.');
            }
          },
        },
      ]
    );
  };

  const handleEdit = () => {
    if (!journal) return;

    setMenuVisible(false);

    router.push({
      pathname: '/write',
      params: { id: journal.id },
    });
  };

  if (!journal) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Günlük bulunamadı.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.topBar}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>‹ Geri</Text>
          </Pressable>

          <Pressable
            style={styles.menuButton}
            onPress={() => setMenuVisible(!menuVisible)}
          >
            <Text style={styles.menuIcon}>•••</Text>
          </Pressable>
        </View>

        {menuVisible && (
          <View style={styles.menu}>
            <Pressable
              style={styles.menuItem}
              onPress={handleEdit}
            >
              <Text style={styles.editIcon}>✎</Text>
              <Text style={styles.menuEditText}>
                Günlüğü Düzenle
              </Text>
            </Pressable>

            <View style={styles.menuDivider} />

            <Pressable
              style={styles.menuItem}
              onPress={handleDelete}
            >
              <Text style={styles.deleteIcon}>⌫</Text>
              <Text style={styles.menuDeleteText}>
                Günlüğü Sil
              </Text>
            </Pressable>
          </View>
        )}

        <Pressable
          style={styles.favoriteButton}
          onPress={handleFavorite}
        >
          <Text style={styles.favoriteButtonText}>
            {journal.isFavorite
              ? '♥  Favorilerimden Kaldır'
              : '♡  Favorilere Ekle'}
          </Text>
        </Pressable>

        <Text style={styles.date}>{journal.date}</Text>

        {journal.mood ? (
          <View style={styles.moodBadge}>
            <Text style={styles.moodText}>
              {MOOD_EMOJIS[journal.mood] ?? ''} {journal.mood}
            </Text>
          </View>
        ) : null}

        <Text style={styles.title}>{journal.title}</Text>

        <View style={styles.divider} />

        <Text style={styles.body}>{journal.content}</Text>

        <Text style={styles.footer}>
          ALACA · GÜNÜN SENDE KALANLARI
        </Text>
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
    paddingBottom: 40,
    flexGrow: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 35,
  },
  backButton: {
    paddingVertical: 8,
  },
  backText: {
    color: COLORS.espresso,
    fontSize: 16,
    fontWeight: '500',
  },
  menuButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    color: COLORS.burgundy,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: -7,
  },
  menu: {
    alignSelf: 'flex-end',
    width: 205,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginTop: -24,
    marginBottom: 22,
    elevation: 5,
    shadowColor: '#30251F',
    shadowOpacity: 0.09,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  menuDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  editIcon: {
    color: COLORS.burgundy,
    fontSize: 18,
  },
  menuEditText: {
    color: COLORS.espresso,
    fontSize: 13,
    fontWeight: '600',
  },
  deleteIcon: {
    color: '#B34B4B',
    fontSize: 18,
  },
  menuDeleteText: {
    color: '#B34B4B',
    fontSize: 13,
    fontWeight: '600',
  },
  favoriteButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#F0E7D9',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginBottom: 25,
  },
  favoriteButtonText: {
    color: COLORS.burgundy,
    fontSize: 13,
    fontWeight: '600',
  },
  date: {
    color: COLORS.champagne,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  moodBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F0E7D9',
    borderRadius: 12,
    paddingVertical: 7,
    paddingHorizontal: 12,
    marginBottom: 18,
  },
  moodText: {
    color: COLORS.espresso,
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    color: COLORS.espresso,
    fontSize: 30,
    fontWeight: '600',
    lineHeight: 39,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 28,
  },
  body: {
    color: COLORS.espresso,
    fontSize: 16,
    lineHeight: 29,
  },
  footer: {
    color: COLORS.muted,
    fontSize: 10,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginTop: 50,
  },
  notFound: {
    color: COLORS.espresso,
    fontSize: 16,
    padding: 24,
  },
});
