
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  getJournals,
  JournalEntry,
  saveJournal,
  updateJournal,
} from "../utils/journalStorage";

const MOODS = [
  { label: "Mutlu", emoji: "😊" },
  { label: "Huzurlu", emoji: "😌" },
  { label: "Üzgün", emoji: "😔" },
  { label: "Yorgun", emoji: "😴" },
  { label: "Heyecanlı", emoji: "🤩" },
  { label: "Kararsız", emoji: "😐" },
];

const COLORS = {
  background: "#F3EDE4",
  espresso: "#30251F",
  champagne: "#B69A70",
  burgundy: "#773D46",
  muted: "#918477",
  paper: "#FFFCF5",
  border: "#E7DACA",
  line: "#E9DFD2",
  rose: "#E8C9C1",
  pale: "#F5EEE4",
};

export default function WriteScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [writingHeight, setWritingHeight] = useState(360);
  const [existingJournal, setExistingJournal] =
    useState<JournalEntry | null>(null);

  const today = new Date().toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    if (!id) return;

    getJournals().then((journals) => {
      const found = journals.find((journal) => journal.id === id);

      if (found) {
        setExistingJournal(found);
        setTitle(found.title);
        setContent(found.content);
        setMood(found.mood ?? "");
      } else {
        Alert.alert("ALACA", "Günlük bulunamadı.", [
          { text: "Tamam", onPress: () => router.back() },
        ]);
      }
    });
  }, [id]);

  const handleSave = async () => {
    if (!content.trim()) {
      Alert.alert("ALACA", "Lütfen günlüğüne birkaç satır yaz.");
      return;
    }

    if (isSaving) return;

    setIsSaving(true);

    try {
      if (id && existingJournal) {
        await updateJournal({
          ...existingJournal,
          title: title.trim() || "Başlıksız günlük",
          content: content.trim(),
          mood,
        });

        Alert.alert(
          "Günlük güncellendi",
          "Değişikliklerin kaydedildi.",
          [{ text: "Tamam", onPress: () => router.back() }]
        );
      } else if (!id) {
        const journal: JournalEntry = {
          id: Date.now().toString(),
          title: title.trim() || "Başlıksız günlük",
          content: content.trim(),
          date: today,
          createdAt: new Date().toISOString(),
          mood,
        };

        await saveJournal(journal);

        Alert.alert(
          "Günlüğün kaydedildi",
          "Bugünün anısı artık ALACA'da.",
          [{ text: "Tamam", onPress: () => router.back() }]
        );
      }
    } catch {
      Alert.alert(
        "Kayıt başarısız",
        "Günlüğün kaydedilemedi. Lütfen tekrar dene."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  const lineCount = Math.ceil(writingHeight / 30) + 2;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* ÜST MENÜ */}
          <View style={styles.topBar}>
            <Pressable
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backArrow}>‹</Text>
              <Text style={styles.backText}>Geri</Text>
            </Pressable>

            <View style={styles.brandContainer}>
              <Text style={styles.brand}>ALACA</Text>
              <View style={styles.brandUnderline} />
            </View>

            <Text style={styles.topLabel}>Günlüğüm:)</Text>
          </View>

          {/* BAŞLIK */}
          <View style={styles.intro}>
            <Text style={styles.eyebrow}>
              ✦  KENDİNE AYIRDIĞIN BİR AN  ✦
            </Text>

            <Text style={styles.heading}>
              {id ? "Hikâyeni düzenle." : "Sevgili günlük..."}
            </Text>

            <Text style={styles.description}>
              İçinden geçenleri özgürce yaz. Bu sayfa yalnızca sana ait.
            </Text>
          </View>

          {/* DUYGU SEÇİMİ */}
          <View style={styles.moodSection}>
            <View style={styles.sectionHeading}>
              <Text style={styles.moodTitle}>
                BUGÜN NASIL HİSSEDİYORSUN?
              </Text>
              <Text style={styles.moodDecoration}>✧</Text>
            </View>

            <View style={styles.moodList}>
              {MOODS.map((item) => {
                const selected = mood === item.label;

                return (
                  <Pressable
                    key={item.label}
                    style={[
                      styles.moodItem,
                      selected && styles.moodItemSelected,
                    ]}
                    onPress={() =>
                      setMood(selected ? "" : item.label)
                    }
                  >
                    <Text style={styles.moodEmoji}>
                      {item.emoji}
                    </Text>

                    <Text
                      style={[
                        styles.moodLabel,
                        selected && styles.moodLabelSelected,
                      ]}
                    >
                      {item.label}
                    </Text>

                    {selected && (
                      <View style={styles.selectedDot} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* GÜNLÜK DEFTERİ */}
          <View style={styles.paper}>
            <View style={styles.spine} />

            <View pointerEvents="none" style={styles.spineDots}>
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <View key={item} style={styles.spineDot} />
              ))}
            </View>

            <View style={styles.paperContent}>
              <View style={styles.paperHeader}>
                <View>
                  <Text style={styles.paperBrand}>
                    A L A C A
                  </Text>
                  <Text style={styles.paperSubtitle}>
                    Günlüğüm
                  </Text>
                </View>

                <View style={styles.dateBadge}>
                  <Text style={styles.dateLabel}>TARİH</Text>
                  <Text style={styles.paperDate}>
                    {existingJournal?.date ?? today}
                  </Text>
                </View>
              </View>

              <View style={styles.paperDivider}>
                <View style={styles.dividerDiamond} />
              </View>

              <View style={styles.titleArea}>
                <TextInput
                  style={styles.titleInput}
                  placeholder="Bugünün başlığı..."
                  placeholderTextColor="#B8A99A"
                  value={title}
                  onChangeText={setTitle}
                  maxLength={80}
                  multiline
                />
              </View>

              <View
                style={[
                  styles.writingArea,
                  { height: writingHeight },
                ]}
              >
                {/* DEFTER ÇİZGİLERİ */}
                <View
                  pointerEvents="none"
                  style={StyleSheet.absoluteFill}
                >
                  {Array.from({ length: lineCount }).map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.horizontalLine,
                        { top: (index + 1) * 30 },
                      ]}
                    />
                  ))}

                  <View style={styles.marginLine} />
                </View>

                <TextInput
                  style={[
                    styles.contentInput,
                    { height: writingHeight },
                  ]}
                  placeholder={
                    "Sevgili günlük,\n\nBugün sana anlatmak istediğim..."
                  }
                  placeholderTextColor="#B7A99A"
                  value={content}
                  onChangeText={setContent}
                  multiline
                  scrollEnabled={false}
                  textAlignVertical="top"
                  onContentSizeChange={(event) => {
                    const newHeight =
                      event.nativeEvent.contentSize.height + 20;

                    setWritingHeight((previous) =>
                      Math.max(360, newHeight)
                    );
                  }}
                />
              </View>

              <View style={styles.paperFooter}>
                <Text style={styles.wordHint}>
                  {wordCount} kelime
                </Text>

                <Text style={styles.paperQuote}>
                  
                </Text>

                <Text style={styles.paperSymbol}>✦</Text>
              </View>
            </View>

            <View pointerEvents="none" style={styles.cornerDecoration}>
              <Text style={styles.cornerFlower}>❧</Text>
            </View>
          </View>

          {/* KAYDET */}
          <Pressable
            style={[
              styles.saveButton,
              isSaving && styles.buttonDisabled,
            ]}
            onPress={handleSave}
            disabled={isSaving}
          >
            <View style={styles.saveIcon}>
              <Text style={styles.saveIconText}>✦</Text>
            </View>

            <Text style={styles.saveButtonText}>
              {isSaving
                ? "Kaydediliyor..."
                : id
                  ? "Değişiklikleri Kaydet"
                  : "Günlüğümü Kaydet"}
            </Text>

            <Text style={styles.saveArrow}>→</Text>
          </Pressable>

          <View style={styles.bottomNote}>
            <View style={styles.noteLine} />
            <Text style={styles.footer}>
              ♡  Bu sayfa yalnızca sana ait.
            </Text>
            <View style={styles.noteLine} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 21,
    paddingTop: 13,
    paddingBottom: 45,
  },
  topBar: {
     flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: 18,
  marginBottom: 36,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 65,
  },
  backArrow: {
    color: COLORS.burgundy,
    fontSize: 27,
    marginRight: 4,
  },
  backText: {
    color: COLORS.burgundy,
    fontSize: 13,
    fontWeight: "600",
  },
  brandContainer: {
    alignItems: "center",
  },
  brand: {
    color: COLORS.espresso,
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: 5,
  },
  brandUnderline: {
    width: 30,
    height: 2,
    backgroundColor: COLORS.champagne,
    marginTop: 5,
  },
  topLabel: {
    color: COLORS.champagne,
    fontSize: 9,
    letterSpacing: 1,
    fontWeight: "700",
  },
  intro: {
    marginBottom: 27,
  },
  eyebrow: {
    color: COLORS.champagne,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  heading: {
    color: COLORS.espresso,
    fontSize: 30,
    fontWeight: "500",
    fontFamily: "serif",
    marginBottom: 9,
  },
  description: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 20,
  },
  moodSection: {
    marginBottom: 24,
  },
  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },
  moodTitle: {
    color: COLORS.champagne,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  moodDecoration: {
    color: COLORS.burgundy,
    fontSize: 19,
  },
  moodList: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 9,
  },
  moodItem: {
    width: "31.5%",
    backgroundColor: "#FAF6EF",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    paddingVertical: 12,
    alignItems: "center",
    gap: 5,
    position: "relative",
  },
  moodItemSelected: {
    backgroundColor: "#F0E4DF",
    borderColor: COLORS.burgundy,
  },
  moodEmoji: {
    fontSize: 22,
  },
  moodLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "500",
  },
  moodLabelSelected: {
    color: COLORS.burgundy,
    fontWeight: "800",
  },
  selectedDot: {
    position: "absolute",
    top: 6,
    right: 7,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.burgundy,
  },
  paper: {
    backgroundColor: COLORS.paper,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#E3D5C5",
    elevation: 5,
    shadowColor: "#594638",
    shadowOpacity: 0.13,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    position: "relative",
    overflow: "hidden",
  },
  spine: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 19,
    backgroundColor: "#F0E5D8",
    borderRightWidth: 1,
    borderRightColor: "#E4D5C5",
  },
  spineDots: {
    position: "absolute",
    left: 5,
    top: 39,
    bottom: 39,
    justifyContent: "space-between",
    zIndex: 2,
  },
  spineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: "#D8C6B2",
  },
  paperContent: {
    paddingTop: 23,
    paddingBottom: 18,
    paddingLeft: 34,
    paddingRight: 19,
  },
  paperHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paperBrand: {
    color: COLORS.burgundy,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 3,
  },
  paperSubtitle: {
    color: COLORS.champagne,
    fontSize: 7,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  dateBadge: {
    backgroundColor: "#F6EFE5",
    borderWidth: 1,
    borderColor: "#E8DCCB",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 5,
    alignItems: "flex-end",
  },
  dateLabel: {
    color: COLORS.champagne,
    fontSize: 7,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 3,
  },
  paperDate: {
    color: COLORS.espresso,
    fontSize: 9,
    fontWeight: "600",
  },
  paperDivider: {
    height: 1,
    backgroundColor: COLORS.line,
    marginTop: 19,
    marginBottom: 12,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  dividerDiamond: {
    width: 7,
    height: 7,
    backgroundColor: COLORS.champagne,
    transform: [{ rotate: "45deg" }],
  },
  titleArea: {
    minHeight: 49,
    justifyContent: "center",
  },
  titleInput: {
    color: COLORS.burgundy,
    fontSize: 21,
    fontWeight: "600",
    fontFamily: "serif",
    paddingVertical: 7,
    minHeight: 45,
  },
  writingArea: {
    position: "relative",
    marginTop: 8,
    overflow: "hidden",
  },
  horizontalLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: COLORS.line,
  },
  marginLine: {
    position: "absolute",
    left: 18,
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: COLORS.rose,
  },
  contentInput: {
    color: COLORS.espresso,
    fontSize: 15,
    lineHeight: 30,
    fontFamily: "serif",
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 27,
    paddingRight: 2,
    includeFontPadding: false,
  },
  paperFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 12,
    marginTop: 8,
  },
  wordHint: {
    color: COLORS.muted,
    fontSize: 9,
  },
  paperQuote: {
    color: COLORS.champagne,
    fontSize: 9,
    fontStyle: "italic",
  },
  paperSymbol: {
    color: COLORS.burgundy,
    fontSize: 15,
  },
  cornerDecoration: {
    position: "absolute",
    top: 76,
    right: 13,
    opacity: 0.55,
  },
  cornerFlower: {
    color: COLORS.champagne,
    fontSize: 23,
  },
  saveButton: {
    backgroundColor: COLORS.burgundy,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 24,
    elevation: 3,
    shadowColor: COLORS.burgundy,
    shadowOpacity: 0.18,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },
  saveIcon: {
    width: 27,
    height: 27,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#B99585",
    alignItems: "center",
    justifyContent: "center",
  },
  saveIconText: {
    color: "#EAD6B9",
    fontSize: 13,
  },
  saveButtonText: {
    color: COLORS.paper,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  saveArrow: {
    color: "#EAD6B9",
    fontSize: 20,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  bottomNote: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginTop: 24,
  },
  noteLine: {
    width: 30,
    height: 1,
    backgroundColor: "#DCCDBB",
  },
  footer: {
    color: COLORS.muted,
    fontSize: 10,
  },
});
