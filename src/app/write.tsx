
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
  background: "#F4EFE7",
  espresso: "#30251F",
  champagne: "#B69A70",
  burgundy: "#773D46",
  muted: "#8B8177",
  white: "#FFFCF8",
  border: "#E5DCCF",
};

export default function WriteScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("");
  const [isSaving, setIsSaving] = useState(false);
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
          mood: mood,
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
          mood: mood,
        };

        await saveJournal(journal);

        Alert.alert(
          "Günlüğün kaydedildi",
          "Bugünün anısı artık ALACA'da.",
          [{ text: "Tamam", onPress: () => router.back() }]
        );
      }
    } catch (error) {
      Alert.alert(
        "Kayıt başarısız",
        "Günlüğün kaydedilemedi. Lütfen tekrar dene."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>‹  Geri</Text>
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.brand}>ALACA</Text>
            <Text style={styles.date}>
              {existingJournal?.date ?? today}
            </Text>
          </View>

          <View style={styles.intro}>
            <Text style={styles.eyebrow}>
              KENDİNE AYIRDIĞIN BİR AN
            </Text>

            <Text style={styles.heading}>
              {id ? "Günlüğünü düzenle" : "Bugün neler oldu?"}
            </Text>

            <Text style={styles.description}>
              Aklından geçenleri, hissettiklerini ve hatırlamak
              istediklerini özgürce yaz.
            </Text>
          </View>
           <View style={styles.moodSection}>
  <Text style={styles.moodTitle}>
    BUGÜN NASIL HİSSEDİYORSUN?
  </Text>

  <View style={styles.moodList}>
    {MOODS.map((item) => (
      <Pressable
        key={item.label}
        style={[
          styles.moodItem,
          mood === item.label && styles.moodItemSelected,
        ]}
        onPress={() => setMood(item.label)}
      >
        <Text style={styles.moodEmoji}>{item.emoji}</Text>
        <Text
          style={[
            styles.moodLabel,
            mood === item.label && styles.moodLabelSelected,
          ]}
        >
          {item.label}
        </Text>
      </Pressable>
    ))}
  </View>
</View>
          <View style={styles.editor}>
            <Text style={styles.label}>
              GÜNLÜĞÜNE BİR BAŞLIK VER
            </Text>

            <TextInput
              style={styles.titleInput}
              placeholder="Bugünün başlığı..."
              placeholderTextColor={COLORS.muted}
              value={title}
              onChangeText={setTitle}
              maxLength={80}
            />

            <View style={styles.separator} />

            <TextInput
              style={styles.contentInput}
              placeholder="Sevgili günlük..."
              placeholderTextColor={COLORS.muted}
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
            />

            <Text style={styles.wordHint}>
              {content.trim()
                ? content.trim().split(/\s+/).length
                : 0}{" "}
              kelime
            </Text>
          </View>

          <Pressable
            style={[
              styles.saveButton,
              isSaving && styles.buttonDisabled,
            ]}
            onPress={handleSave}
            disabled={isSaving}
          >
            <Text style={styles.saveButtonText}>
              {isSaving
                ? "Kaydediliyor..."
                : id
                  ? "Değişiklikleri Kaydet"
                  : "Günlüğümü Kaydet"}
            </Text>
          </Pressable>

          <Text style={styles.footer}>
            Bu sayfa yalnızca sana ait.
          </Text>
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
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  backButton: {
    marginTop: 12,
  marginBottom: 22,
  paddingVertical: 12,
  paddingHorizontal: 8,
  alignSelf: 'flex-start',
  },
  backText: {
    color: COLORS.burgundy,
    fontSize: 15,
    fontWeight: "600",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 40,
  },
  brand: {
    color: COLORS.espresso,
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 5,
  },
  date: {
    color: COLORS.muted,
    fontSize: 12,
  },
  intro: {
    marginBottom: 28,
  },
  eyebrow: {
    color: COLORS.champagne,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 12,
  },
  heading: {
    color: COLORS.espresso,
    fontSize: 30,
    fontWeight: "500",
    marginBottom: 10,
  },
  description: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 23,
  },
    moodSection: {
    marginBottom: 22,
  },
  moodTitle: {
    color: COLORS.champagne,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 14,
  },
  moodList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  moodItem: {
    width: "31%",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    gap: 5,
  },
  moodItemSelected: {
    borderColor: COLORS.champagne,
    backgroundColor: "#F0E7D9",
  },
  moodEmoji: {
    fontSize: 23,
  },
  moodLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "500",
  },
  moodLabelSelected: {
    color: COLORS.espresso,
    fontWeight: "700",
  },
  editor: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 20,
    minHeight: 340,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: {
    color: COLORS.champagne,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  titleInput: {
    color: COLORS.espresso,
    fontSize: 20,
    fontWeight: "600",
    paddingVertical: 8,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },
  contentInput: {
    color: COLORS.espresso,
    fontSize: 15,
    lineHeight: 26,
    minHeight: 190,
    paddingTop: 4,
  },
  wordHint: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: "right",
    marginTop: 12,
  },
  saveButton: {
    backgroundColor: COLORS.espresso,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: "center",
    marginTop: 22,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  footer: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: 22,
  },
});
