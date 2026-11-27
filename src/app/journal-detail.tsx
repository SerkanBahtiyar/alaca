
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
};

export default function JournalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [journal, setJournal] = useState<JournalEntry | null>(null);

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
  } catch (error) {
    Alert.alert('Hata', 'Favori durumu güncellenemedi.');
  }
};
  const handleDelete = () => {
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
            await deleteJournal(journal!.id);
            router.back();
          } catch (error) {
            Alert.alert('Hata', 'Günlük silinemedi.');
          }
        },
      },
    ]
  );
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
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backButton}>‹  Geri</Text>
        </Pressable>
        <Pressable
  style={styles.editButton}
  onPress={() =>
    router.push({
      pathname: '/write',
      params: { id: journal.id },
    })
  }
>
  <Text style={styles.editButtonText}>Günlüğü Düzenle</Text>
  <Pressable
  style={styles.deleteButton}
  onPress={handleDelete}
>
  <Text style={styles.deleteButtonText}>Günlüğü Sil</Text>
</Pressable>
</Pressable>
<Pressable
  style={styles.favoriteButton}
  onPress={handleFavorite}
>
  <Text style={styles.favoriteButtonText}>
  {journal.isFavorite
    ? '♥ Favorilerimden Kaldır'
    : '♡ Favorilere Ekle'}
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
    flexGrow: 1,
  },
  backButton: {
    color: COLORS.espresso,
    fontSize: 16,
    marginBottom: 42,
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
  editButton: {
  alignSelf: 'flex-start',
  borderWidth: 1,
  borderColor: COLORS.champagne,
  borderRadius: 12,
  paddingVertical: 10,
  paddingHorizontal: 16,
  marginBottom: 28,
},

editButtonText: {
  color: COLORS.espresso,
  fontSize: 13,
  fontWeight: '600',
},
deleteButton: {
  alignSelf: 'flex-start',
  borderWidth: 1,
  borderColor: COLORS.burgundy,
  borderRadius: 12,
  paddingVertical: 10,
  paddingHorizontal: 16,
  marginBottom: 28,
},

deleteButtonText: {
  color: COLORS.burgundy,
  fontSize: 13,
  fontWeight: '600',
},

  notFound: {
    color: COLORS.espresso,
    fontSize: 16,
    padding: 24,
  },
  favoriteButton: {
  alignSelf: 'flex-start',
  backgroundColor: '#F0E7D9',
  borderRadius: 12,
  paddingVertical: 9,
  paddingHorizontal: 14,
  marginBottom: 18,
},
favoriteButtonText: {
  color: COLORS.burgundy,
  fontSize: 13,
  fontWeight: '600',
},
});
