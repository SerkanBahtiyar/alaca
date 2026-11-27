
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';

import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getJournals,
  JournalEntry,
} from '../../utils/journalStorage';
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
  burgundy: '#773D46',
  muted: '#95877A',
  card: '#FBF8F3',
  border: '#E8DED1',
};

const today = new Date();


const formattedDate = today
  .toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  .toLocaleUpperCase('tr-TR');

export default function HomeScreen() {
    const router = useRouter();
      const [journals, setJournals] = useState<JournalEntry[]>([]);
      const [calendarDate, setCalendarDate] = useState(new Date());
      const [searchQuery, setSearchQuery] = useState('');
      const filteredJournals = journals.filter((journal) => {
  const query = searchQuery.toLocaleLowerCase('tr-TR').trim();

  return (
    journal.title.toLocaleLowerCase('tr-TR').includes(query) ||
    journal.content.toLocaleLowerCase('tr-TR').includes(query)
  );
});

const calendarYear = calendarDate.getFullYear();
const calendarMonth = calendarDate.getMonth();

const firstDay = new Date(
  calendarYear,
  calendarMonth,
  1
).getDay();

const daysInMonth = new Date(
  calendarYear,
  calendarMonth + 1,
  0
).getDate();

const monthName = calendarDate.toLocaleDateString('tr-TR', {
  month: 'long',
  year: 'numeric',
});
const journalByDay = new Map<number, JournalEntry[]>();

journals.forEach((journal) => {
  const journalDate = new Date(journal.createdAt);

  if (
    journalDate.getFullYear() === calendarYear &&
    journalDate.getMonth() === calendarMonth
  ) {
    const day = journalDate.getDate();
    const dayJournals = journalByDay.get(day) ?? [];

    dayJournals.push(journal);
    journalByDay.set(day, dayJournals);
  }
});
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      getJournals().then((data) => {
        if (isActive) {
          setJournals(data);
        }
      });

      return () => {
        isActive = false;
      };
    }, [])
  );
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>ALACA.</Text>
            <Text style={styles.logoSubtitle}>
              KİŞİSEL GÜNLÜK
            </Text>
          </View>

          <View style={styles.profileButton}>
            <Text style={styles.profileLetter}>❦</Text>
          </View>
        </View>

        {/* WELCOME */}
        <View style={styles.welcomeSection}>
          <Text style={styles.date}>{formattedDate}</Text>

          <Text style={styles.welcomeTitle}>
            Günün sende{'\n'}
            <Text style={styles.italicTitle}>kalanları.</Text>
          </Text>

          <Text style={styles.description}>
            Biraz dur, düşün ve kendine zaman ayır.
            Bugün senin hikâyen.
          </Text>
        </View>

        {/* DAILY THOUGHT */}
        <View style={styles.quoteCard}>
          <View style={styles.quoteTop}>
            <Text style={styles.quoteLabel}>GÜNÜN NOTU</Text>
            <Text style={styles.quoteSymbol}>✦</Text>
          </View>

          <Text style={styles.quoteTitle}>
            Her gün, kendini yeniden keşfetmek için
            bir fırsattır.
          </Text>

          <View style={styles.quoteLine} />

          <Text style={styles.quoteFooter}>
            Kendine ayırdığın zaman değerlidir.
          </Text>
        </View>

        {/* NEW ENTRY */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Bugün nasıl geçti?
          </Text>
          <Text style={styles.sectionSubtitle}>
            Düşüncelerini kaydet
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.writeButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => router.push('/write')}
        >
          <View style={styles.writeIcon}>
            <Text style={styles.plusIcon}>+</Text>
          </View>

          <View style={styles.writeButtonText}>
            <Text style={styles.writeButtonTitle}>
              Yeni günlük yaz
            </Text>
            <Text style={styles.writeButtonSubtitle}>
              İçinden geçenleri kelimelere dök
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </Pressable>

        {/* RECENT ENTRIES */}
        <View style={styles.searchContainer}>
  <Text style={styles.searchIcon}>⌕</Text>

  <TextInput
    style={styles.searchInput}
    placeholder="Günlüklerinde ara..."
    placeholderTextColor={COLORS.muted}
    value={searchQuery}
    onChangeText={setSearchQuery}
  />
</View>
        <View style={styles.calendarCard}>
  <View style={styles.calendarHeader}>
    <Text style={styles.calendarTitle}>Ruh Hali Takvimi</Text>

    <View style={styles.calendarNavigation}>
      <Pressable
        onPress={() =>
          setCalendarDate(
            new Date(calendarYear, calendarMonth - 1, 1)
          )
        }
        style={styles.calendarNavButton}
      >
        <Text style={styles.calendarNavText}>‹</Text>
      </Pressable>

      <Text style={styles.calendarMonth}>{monthName}</Text>

      <Pressable
        onPress={() =>
          setCalendarDate(
            new Date(calendarYear, calendarMonth + 1, 1)
          )
        }
        style={styles.calendarNavButton}
      >
        <Text style={styles.calendarNavText}>›</Text>
      </Pressable>
    </View>
  </View>
    <View style={styles.calendarWeekDays}>
      
    {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(
      (day) => (
        <Text key={day} style={styles.calendarWeekDay}>
          {day}
        </Text>
      )
    )}
  </View>
  <View style={styles.calendarDays}>
  {Array.from({ length: firstDay === 0 ? 6 : firstDay - 1 }).map(
    (_, index) => (
      <View key={`empty-${index}`} style={styles.calendarDay} />
    )
  )}

 {Array.from({ length: daysInMonth }).map((_, index) => {
  const day = index + 1;
  const dayJournals = journalByDay.get(day) ?? [];

  const latestMoodJournal = dayJournals
    .filter((item) => item.mood)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )[0];

  return (
    <Pressable
      key={day}
      style={styles.calendarDay}
      onPress={() => {
  if (dayJournals.length > 0) {
    router.push({
      pathname: '/day-journals',
      params: {
        date: `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      },
    });
  }
}}
    >
      <Text style={styles.calendarDayText}>{day}</Text>

      {latestMoodJournal?.mood ? (
        <Text style={styles.calendarMood}>
          {MOOD_EMOJIS[latestMoodJournal.mood] ?? ''}
        </Text>
      ) : null}
    </Pressable>
  );
})}
</View>
</View>


        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitle}>
            Son günlüklerin
          </Text>
          <Text style={styles.viewAll}>TÜMÜ</Text>
        </View>

       
{journals.length === 0 ? (
  <View style={styles.emptyCard}>
    <View style={styles.emptyIcon}>
      <Text style={styles.emptyEmoji}>✎</Text>
    </View>

    <Text style={styles.emptyTitle}>
      Henüz bir kayıt yok
    </Text>

    <Text style={styles.emptyDescription}>
      İlk günlüğünü yazarak anılarını
      biriktirmeye başlayabilirsin.
    </Text>
  </View>
) : searchQuery.trim() !== '' && filteredJournals.length === 0 ? (
  <View style={styles.emptyCard}>
    <Text style={styles.emptyTitle}>
      Sonuç bulunamadı
    </Text>

    <Text style={styles.emptyDescription}>
      Aradığın kelimeyle eşleşen bir günlük bulunamadı.
    </Text>
  </View>
) : (
  <View style={styles.journalList}>
    {(searchQuery.trim() !== ''
      ? filteredJournals
      : journals.slice(0, 3)
    ).map((journal) => (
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
        <Text style={styles.journalDate}>
          {journal.date}
        </Text>

        <Text style={styles.journalTitle}>
          {journal.title}
        </Text>

        <Text style={styles.journalPreview} numberOfLines={2}>
          {journal.content}
        </Text>
      </Pressable>
    ))}
  </View>
)}


        {/* FOOTER */}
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

  scrollContent: {
    paddingHorizontal: 25,
    paddingTop: 12,
    paddingBottom: 35,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 48,
  },

  logo: {
    color: COLORS.espresso,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: 3,
  },

  logoSubtitle: {
    color: COLORS.champagne,
    fontSize: 9,
    letterSpacing: 2.5,
    marginTop: 4,
  },

  profileButton: {
     width: 43,
  height: 43,
  borderRadius: 22,
  backgroundColor: '#773D46',
  borderWidth: 1,
  borderColor: '#B69A70',
  justifyContent: 'center',
  alignItems: 'center',
  },

  profileLetter: {
    color: COLORS.espresso,
    fontSize: 16,
    fontWeight: '600',
  },

  welcomeSection: {
    marginBottom: 30,
  },

  date: {
    color: COLORS.champagne,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 18,
  },

  welcomeTitle: {
    color: COLORS.espresso,
    fontSize: 39,
    fontWeight: '300',
    lineHeight: 47,
    letterSpacing: -1.5,
  },

  italicTitle: {
    color: COLORS.burgundy,
    fontStyle: 'italic',
    fontWeight: '500',
  },

  description: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 23,
    marginTop: 15,
    maxWidth: 280,
  },

  quoteCard: {
    backgroundColor: COLORS.espresso,
    borderRadius: 19,
    padding: 23,
    marginBottom: 36,
  },

  quoteTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },

  quoteLabel: {
    color: COLORS.champagne,
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '700',
  },

  quoteSymbol: {
    color: COLORS.champagne,
    fontSize: 20,
  },

  quoteTitle: {
    color: COLORS.card,
    fontSize: 21,
    lineHeight: 31,
    fontWeight: '400',
  },

  quoteLine: {
    height: 1,
    backgroundColor: '#594940',
    marginVertical: 20,
  },

  quoteFooter: {
    color: '#C5B4A4',
    fontSize: 11,
    letterSpacing: 0.3,
  },

  sectionHeader: {
    marginBottom: 17,
  },

  sectionTitle: {
    color: COLORS.espresso,
    fontSize: 19,
    fontWeight: '600',
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },

  writeButton: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 37,
  },

  buttonPressed: {
    opacity: 0.7,
  },

  writeIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.espresso,
    justifyContent: 'center',
    alignItems: 'center',
  },

  plusIcon: {
    color: COLORS.card,
    fontSize: 26,
    fontWeight: '300',
  },

  writeButtonText: {
    flex: 1,
    marginLeft: 13,
  },

  writeButtonTitle: {
    color: COLORS.espresso,
    fontSize: 14,
    fontWeight: '600',
  },

  writeButtonSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },

  arrow: {
    color: COLORS.champagne,
    fontSize: 27,
    marginLeft: 8,
  },

  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 17,
  },

  viewAll: {
    color: COLORS.champagne,
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: '700',
  },

  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 25,
    alignItems: 'center',
  },

  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFE6DA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  emptyEmoji: {
    color: COLORS.burgundy,
    fontSize: 23,
  },

  emptyTitle: {
    color: COLORS.espresso,
    fontSize: 15,
    fontWeight: '600',
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 240,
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

  journalDate: {
    color: COLORS.champagne,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 9,
  },

  journalTitle: {
    color: COLORS.espresso,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 7,
  },

  journalPreview: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
  },
  footer: {
    color: COLORS.champagne,
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 35,
  },
    calendarCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 18,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  calendarHeader: {
    gap: 14,
  },

  calendarTitle: {
    color: COLORS.espresso,
    fontSize: 17,
    fontWeight: '700',
  },

  calendarNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  calendarNavButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  calendarNavText: {
    color: COLORS.espresso,
    fontSize: 25,
  },

  calendarMonth: {
    color: COLORS.champagne,
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',

  },
  calendarWeekDays: {
  flexDirection: 'row',
  justifyContent: 'space-around',
  marginTop: 20,
  marginBottom: 12,
},

calendarWeekDay: {
  width: '13%',
  textAlign: 'center',
  color: COLORS.muted,
  fontSize: 11,
  fontWeight: '600',
},
calendarDays: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'flex-start',
},

calendarDay: {
  width: '14.28%',
  height: 48,
  alignItems: 'center',
  justifyContent: 'center',
},

calendarDayText: {
  color: COLORS.espresso,
  fontSize: 13,
  fontWeight: '500',
},
calendarMood: {
  fontSize: 15,
  marginTop: 2,
},
searchContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: COLORS.card,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: 14,
  paddingHorizontal: 16,
  height: 52,
  marginBottom: 22,
},

searchIcon: {
  color: COLORS.champagne,
  fontSize: 25,
  marginRight: 10,
},

searchInput: {
  flex: 1,
  color: COLORS.espresso,
  fontSize: 13,
},
});
