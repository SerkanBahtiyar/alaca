
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getJournals,
  JournalEntry,
} from "../../utils/journalStorage";

const MOOD_EMOJIS: Record<string, string> = {
  Mutlu: "😊",
  Huzurlu: "😌",
  Üzgün: "😔",
  Yorgun: "😴",
  Heyecanlı: "🤩",
  Kararsız: "😐",
};

const COLORS = {
  background: "#F4EFE7",
  espresso: "#30251F",
  champagne: "#B69A70",
  burgundy: "#773D46",
  muted: "#95877A",
  card: "#FBF8F3",
  border: "#E8DED1",
  paper: "#FFFCF6",
  lightGold: "#EDE2D2",
  softBurgundy: "#F1E5E3",
};

const today = new Date();

const formattedDate = today
  .toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
  .toLocaleUpperCase("tr-TR");

export default function HomeScreen() {
  const router = useRouter();

  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");

  const filteredJournals = journals.filter((journal) => {
    const query = searchQuery.toLocaleLowerCase("tr-TR").trim();

    return (
      journal.title.toLocaleLowerCase("tr-TR").includes(query) ||
      journal.content.toLocaleLowerCase("tr-TR").includes(query)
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

  const monthName = calendarDate.toLocaleDateString("tr-TR", {
    month: "long",
    year: "numeric",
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

  const currentMonthJournalCount = Array.from(
    journalByDay.values()
  ).reduce((total, items) => total + items.length, 0);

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
              Kendine ayırdığın her satır, kendine attığın bir adım.
            </Text>
          </View>

          <View style={styles.profileButton}>
            <Text style={styles.profileLetter}>❦</Text>
          </View>
        </View>

        {/* WELCOME */}
        <View style={styles.welcomeSection}>
          <View style={styles.dateContainer}>
            <View style={styles.dateLine} />
            <Text style={styles.date}>{formattedDate}</Text>
          </View>

          <Text style={styles.welcomeTitle}>
            Günün sende{"\n"}
            <Text style={styles.italicTitle}>kalanları.</Text>
          </Text>

          <Text style={styles.description}>
            Biraz dur, düşün ve kendine zaman ayır.
            {"\n"}Bugün senin hikâyen.
          </Text>

          <View style={styles.welcomeDecoration} />
        </View>

        {/* DAILY THOUGHT */}
        <View style={styles.quoteCard}>
          <View style={styles.quoteDecoration}>
            <Text style={styles.quoteDecorationText}>“</Text>
          </View>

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

          <View style={styles.quoteBottom}>
            <Text style={styles.quoteBrand}>ALACA · Günlük</Text>
          </View>
        </View>

        {/* NEW ENTRY */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>
              KENDİNE BİR İYİLİK YAP
            </Text>
            <Text style={styles.sectionTitle}>
              Bugün nasıl geçti?
            </Text>
            <Text style={styles.sectionSubtitle}>
              Düşüncelerini kâğıda dök.
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.writeButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => router.push("/write")}
        >
          <View style={styles.writeIcon}>
            <Text style={styles.plusIcon}>✎</Text>
          </View>

          <View style={styles.writeButtonText}>
            <Text style={styles.writeButtonTitle}>
              Yeni günlük yaz
            </Text>
            <Text style={styles.writeButtonSubtitle}>
              Kendine ait yeni bir sayfa aç
            </Text>
          </View>

          <View style={styles.writeArrow}>
            <Text style={styles.arrow}>›</Text>
          </View>
        </Pressable>

        {/* SEARCH */}
        <View style={styles.searchSection}>
          <Text style={styles.sectionEyebrow}>ANI ARŞİVİN</Text>

          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>⌕</Text>

            <TextInput
              style={styles.searchInput}
              placeholder="Günlüklerinde ara..."
              placeholderTextColor={COLORS.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")}>
                <Text style={styles.clearSearch}>×</Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* CALENDAR */}
        <View style={styles.calendarCard}>
          <View style={styles.calendarTop}>
            <View>
              <Text style={styles.cardEyebrow}>ANILARININ İZİ</Text>
              <Text style={styles.calendarTitle}>
                Ruh Hali Takvimi
              </Text>
            </View>

            <View style={styles.calendarIcon}>
              <Text style={styles.calendarIconText}>✦</Text>
            </View>
          </View>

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

          <View style={styles.calendarWeekDays}>
            {["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map(
              (day) => (
                <Text key={day} style={styles.calendarWeekDay}>
                  {day}
                </Text>
              )
            )}
          </View>

          <View style={styles.calendarDays}>
            {Array.from({
              length: firstDay === 0 ? 6 : firstDay - 1,
            }).map((_, index) => (
              <View
                key={`empty-${index}`}
                style={styles.calendarDay}
              />
            ))}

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

              const isToday =
                new Date().getFullYear() === calendarYear &&
                new Date().getMonth() === calendarMonth &&
                new Date().getDate() === day;

              const hasJournal = dayJournals.length > 0;

              return (
                <Pressable
                  key={day}
                  style={[
                    styles.calendarDay,
                    isToday && styles.todayCalendarDay,
                  ]}
                  onPress={() => {
                    if (hasJournal) {
                      router.push({
                        pathname: "/day-journals",
                        params: {
                          date: `${calendarYear}-${String(
                            calendarMonth + 1
                          ).padStart(2, "0")}-${String(day).padStart(
                            2,
                            "0"
                          )}`,
                        },
                      });
                    }
                  }}
                >
                  <Text
                    style={[
                      styles.calendarDayText,
                      isToday && styles.todayCalendarDayText,
                      hasJournal && styles.hasJournalDayText,
                    ]}
                  >
                    {day}
                  </Text>

                  {latestMoodJournal?.mood ? (
                    <Text style={styles.calendarMood}>
                      {MOOD_EMOJIS[latestMoodJournal.mood] ?? ""}
                    </Text>
                  ) : hasJournal ? (
                    <View style={styles.calendarDot} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.calendarFooter}>
            <View style={styles.calendarLegend}>
              <View style={styles.legendDot} />
              <Text style={styles.legendText}>
                Günlük yazdığın günler
              </Text>
            </View>

            <Text style={styles.monthCount}>
              {currentMonthJournalCount} anı
            </Text>
          </View>
        </View>

        {/* RECENT ENTRIES */}
        <View style={styles.recentHeader}>
          <View>
            <Text style={styles.cardEyebrow}>KÜÇÜK HATIRALAR</Text>
            <Text style={styles.sectionTitle}>
              Son günlüklerin
            </Text>
          </View>

          <Text style={styles.viewAll}>SON 3 KAYIT</Text>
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

            <Pressable
              style={styles.emptyButton}
              onPress={() => router.push("/write")}
            >
              <Text style={styles.emptyButtonText}>
                İlk günlüğünü yaz
              </Text>
            </Pressable>
          </View>
        ) : searchQuery.trim() !== "" &&
          filteredJournals.length === 0 ? (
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
            {(searchQuery.trim() !== ""
              ? filteredJournals
              : journals.slice(0, 3)
            ).map((journal, index) => {
              const entryDate = new Date(journal.createdAt);

              return (
                <Pressable
                  key={journal.id}
                  style={({ pressed }) => [
                    styles.journalCard,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() =>
                    router.push({
                      pathname: "/journal-detail",
                      params: { id: journal.id },
                    })
                  }
                >
                  <View style={styles.journalAccent} />

                  <View style={styles.journalCardContent}>
                    <View style={styles.journalCardTop}>
                      <View style={styles.journalDateContainer}>
                        <Text style={styles.journalDateNumber}>
                          {entryDate.getDate()}
                        </Text>

                        <View>
                          <Text style={styles.journalDateMonth}>
                            {entryDate
                              .toLocaleDateString("tr-TR", {
                                month: "long",
                              })
                              .toLocaleUpperCase("tr-TR")}
                          </Text>

                          <Text style={styles.journalDateYear}>
                            {entryDate.getFullYear()}
                          </Text>
                        </View>
                      </View>

                      {journal.mood ? (
                        <View style={styles.journalMood}>
                          <Text style={styles.journalMoodEmoji}>
                            {MOOD_EMOJIS[journal.mood] ?? ""}
                          </Text>

                          <Text style={styles.journalMoodText}>
                            {journal.mood}
                          </Text>
                        </View>
                      ) : (
                        <Text style={styles.journalDecoration}>✦</Text>
                      )}
                    </View>

                    <View style={styles.journalTitleRow}>
                      <Text
                        style={styles.journalTitle}
                        numberOfLines={1}
                      >
                        {journal.title}
                      </Text>

                      <Text style={styles.journalIndex}>
                        {String(index + 1).padStart(2, "0")}
                      </Text>
                    </View>

                    <Text
                      style={styles.journalPreview}
                      numberOfLines={2}
                    >
                      {journal.content}
                    </Text>

                    <View style={styles.journalCardFooter}>
                      <Text style={styles.readJournal}>
                        HATIRANI YENİDEN KEŞFET
                      </Text>

                      <View style={styles.journalArrowCircle}>
                        <Text style={styles.journalArrow}>↗</Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* FOOTER */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerSymbol}>✦</Text>
          <Text style={styles.footer}>
            ALACA · GÜNÜN SENDE KALANLARI
          </Text>
          <Text style={styles.footerNote}>
            Her anı, kendine ait bir hikâye.
          </Text>
        </View>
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
    paddingTop: 15,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 23,
  },

  logo: {
    color: COLORS.espresso,
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: 4,
  },

  logoSubtitle: {
    color: COLORS.champagne,
    fontSize: 8,
    letterSpacing: 0.7,
    marginTop: 5,
    fontWeight: "500",
    maxWidth: 255,
    lineHeight: 13,
  },

  profileButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: COLORS.burgundy,
    borderWidth: 1,
    borderColor: COLORS.champagne,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    shadowColor: COLORS.espresso,
    shadowOpacity: 0.12,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },

  profileLetter: {
    color: COLORS.paper,
    fontSize: 22,
  },

  welcomeSection: {
    marginBottom: 25,
    position: "relative",
  },

  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
    gap: 9,
  },

  dateLine: {
    width: 22,
    height: 1,
    backgroundColor: COLORS.champagne,
  },

  date: {
    color: COLORS.champagne,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.7,
  },

  welcomeTitle: {
    color: COLORS.espresso,
    fontSize: 40,
    fontWeight: "300",
    lineHeight: 49,
    letterSpacing: -1.5,
  },

  italicTitle: {
    color: COLORS.burgundy,
    fontStyle: "italic",
    fontWeight: "500",
  },

  description: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 22,
    marginTop: 14,
  },

  welcomeDecoration: {
    position: "absolute",
    right: 8,
    bottom: 4,
  },

  decorationText: {
    color: "#DCCBB4",
    fontSize: 48,
  },

  quoteCard: {
    backgroundColor: COLORS.espresso,
    borderRadius: 19,
    padding: 23,
    marginBottom: 34,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#4A3B32",
  },

  quoteDecoration: {
    position: "absolute",
    right: 13,
    top: -15,
  },

  quoteDecorationText: {
    color: "#514139",
    fontSize: 115,
    fontWeight: "300",
  },

  quoteTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  quoteLabel: {
    color: COLORS.champagne,
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: "700",
  },

  quoteSymbol: {
    color: COLORS.champagne,
    fontSize: 19,
  },

  quoteTitle: {
    color: COLORS.paper,
    fontSize: 21,
    lineHeight: 31,
    fontWeight: "400",
    maxWidth: 270,
  },

  quoteLine: {
    height: 1,
    backgroundColor: "#594940",
    marginVertical: 19,
  },

  quoteFooter: {
    color: "#C5B4A4",
    fontSize: 11,
    letterSpacing: 0.3,
  },

  quoteBottom: {
    alignItems: "flex-end",
    marginTop: 17,
  },

  quoteBrand: {
    color: "#887566",
    fontSize: 8,
    letterSpacing: 1.8,
  },

  sectionHeader: {
    marginBottom: 17,
  },

  sectionEyebrow: {
    color: COLORS.champagne,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.6,
    marginBottom: 7,
  },

  sectionTitle: {
    color: COLORS.espresso,
    fontSize: 20,
    fontWeight: "600",
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },

  writeButton: {
    backgroundColor: COLORS.burgundy,
    borderRadius: 16,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 33,
    elevation: 3,
    shadowColor: COLORS.burgundy,
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  buttonPressed: {
    opacity: 0.78,
  },

  writeIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#8A555B",
    borderWidth: 1,
    borderColor: "#A87877",
    justifyContent: "center",
    alignItems: "center",
  },

  plusIcon: {
    color: COLORS.paper,
    fontSize: 24,
  },

  writeButtonText: {
    flex: 1,
    marginLeft: 13,
  },

  writeButtonTitle: {
    color: COLORS.paper,
    fontSize: 14,
    fontWeight: "700",
  },

  writeButtonSubtitle: {
    color: "#E2CFC5",
    fontSize: 10,
    marginTop: 5,
  },

  writeArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#89545A",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 7,
  },

  arrow: {
    color: COLORS.paper,
    fontSize: 23,
  },

  searchSection: {
    marginBottom: 25,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 15,
    height: 51,
    marginTop: 10,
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

  clearSearch: {
    color: COLORS.burgundy,
    fontSize: 24,
    paddingHorizontal: 5,
  },

  calendarCard: {
    backgroundColor: COLORS.paper,
    borderRadius: 19,
    padding: 18,
    marginBottom: 34,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    shadowColor: COLORS.espresso,
    shadowOpacity: 0.06,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },

  calendarTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 19,
  },

  cardEyebrow: {
    color: COLORS.champagne,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 6,
  },

  calendarTitle: {
    color: COLORS.espresso,
    fontSize: 18,
    fontWeight: "700",
  },

  calendarIcon: {
    width: 37,
    height: 37,
    borderRadius: 13,
    backgroundColor: COLORS.lightGold,
    alignItems: "center",
    justifyContent: "center",
  },

  calendarIconText: {
    color: COLORS.burgundy,
    fontSize: 18,
  },

  calendarNavigation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },

  calendarNavButton: {
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  calendarNavText: {
    color: COLORS.burgundy,
    fontSize: 24,
    lineHeight: 28,
  },

  calendarMonth: {
    color: COLORS.espresso,
    fontSize: 13,
    fontWeight: "700",
    textTransform: "capitalize",
  },

  calendarWeekDays: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 18,
    marginBottom: 10,
  },

  calendarWeekDay: {
    width: "14.28%",
    textAlign: "center",
    color: COLORS.champagne,
    fontSize: 10,
    fontWeight: "700",
  },

  calendarDays: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },

  calendarDay: {
    width: "14.28%",
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
  },

  todayCalendarDay: {
    backgroundColor: COLORS.softBurgundy,
  },

  calendarDayText: {
    color: COLORS.espresso,
    fontSize: 12,
    fontWeight: "500",
  },

  todayCalendarDayText: {
    color: COLORS.burgundy,
    fontWeight: "800",
  },

  hasJournalDayText: {
    fontWeight: "700",
  },

  calendarMood: {
    fontSize: 13,
    marginTop: 1,
  },

  calendarDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.burgundy,
    marginTop: 4,
  },

  calendarFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 12,
    paddingTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  calendarLegend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.burgundy,
  },

  legendText: {
    color: COLORS.muted,
    fontSize: 9,
  },

  monthCount: {
    color: COLORS.champagne,
    fontSize: 10,
    fontWeight: "700",
  },

  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 17,
  },

  viewAll: {
    color: COLORS.champagne,
    fontSize: 9,
    letterSpacing: 1.2,
    fontWeight: "700",
    paddingBottom: 3,
  },

  emptyCard: {
    backgroundColor: COLORS.paper,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 25,
    alignItems: "center",
  },

  emptyIcon: {
    width: 49,
    height: 49,
    borderRadius: 25,
    backgroundColor: COLORS.lightGold,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  emptyEmoji: {
    color: COLORS.burgundy,
    fontSize: 23,
  },

  emptyTitle: {
    color: COLORS.espresso,
    fontSize: 15,
    fontWeight: "700",
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
    maxWidth: 240,
  },

  emptyButton: {
    backgroundColor: COLORS.burgundy,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 17,
  },

  emptyButtonText: {
    color: COLORS.paper,
    fontSize: 11,
    fontWeight: "600",
  },

  /* PREMIUM JOURNAL CARDS */

  journalList: {
    gap: 15,
  },

  journalCard: {
    flexDirection: "row",
    backgroundColor: COLORS.paper,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E9DFD3",
    overflow: "hidden",
    elevation: 2,
    shadowColor: COLORS.espresso,
    shadowOpacity: 0.055,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
  },

  journalAccent: {
    width: 3,
    backgroundColor: COLORS.burgundy,
  },

  journalCardContent: {
    flex: 1,
    paddingHorizontal: 17,
    paddingVertical: 16,
  },

  journalCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },

  journalDateContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  journalDateNumber: {
    color: COLORS.burgundy,
    fontSize: 27,
    fontWeight: "300",
    letterSpacing: -1,
  },

  journalDateMonth: {
    color: COLORS.champagne,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  journalDateYear: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 3,
    letterSpacing: 0.5,
  },

  journalMood: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1E9DD",
    borderWidth: 1,
    borderColor: "#E8DCCB",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 5,
  },

  journalMoodEmoji: {
    fontSize: 12,
  },

  journalMoodText: {
    color: COLORS.burgundy,
    fontSize: 9,
    fontWeight: "600",
  },

  journalDecoration: {
    color: COLORS.champagne,
    fontSize: 17,
  },

  journalTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 8,
  },

  journalTitle: {
    flex: 1,
    color: COLORS.espresso,
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.4,
  },

  journalIndex: {
    color: "#D8C8B5",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1,
  },

  journalPreview: {
    color: "#928477",
    fontSize: 12,
    lineHeight: 21,
    fontWeight: "400",
  },

  journalCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#EEE5DA",
    marginTop: 16,
    paddingTop: 12,
  },

  readJournal: {
    color: COLORS.champagne,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.3,
  },

  journalArrowCircle: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: "#F2E9E0",
    borderWidth: 1,
    borderColor: "#E9DCCE",
    alignItems: "center",
    justifyContent: "center",
  },

  journalArrow: {
    color: COLORS.burgundy,
    fontSize: 15,
  },

  footerContainer: {
    alignItems: "center",
    marginTop: 37,
  },

  footerSymbol: {
    color: COLORS.champagne,
    fontSize: 17,
    marginBottom: 8,
  },

  footer: {
    color: COLORS.champagne,
    fontSize: 8,
    letterSpacing: 1.7,
    textAlign: "center",
  },

  footerNote: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 7,
  },
});
