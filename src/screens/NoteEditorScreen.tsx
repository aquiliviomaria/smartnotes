import { Feather } from "@expo/vector-icons";
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import { Button } from "../components/Button";
import { categories, colors } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { noteService } from "../services/noteService";
import { Note, NoteCategory, NoteInput, RootStackParamList } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "NoteEditor">;

const emptyForm: NoteInput = {
  title: "",
  content: "",
  category: "Pessoal",
  favorite: false,
};

export function NoteEditorScreen({ navigation, route }: Props) {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [form, setForm] = useState<NoteInput>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isViewMode = route.params?.mode === "view";

  useEffect(() => {
    if (!user) {
      return;
    }

    const unsubscribe = noteService.subscribeToUserNotes(user.uid, setNotes);
    return unsubscribe;
  }, [user]);

  const currentNote = useMemo(
    () => notes.find((note) => note.id === route.params?.noteId),
    [notes, route.params?.noteId]
  );

  useEffect(() => {
    if (currentNote) {
      setForm({
        title: currentNote.title,
        content: currentNote.content,
        category: currentNote.category,
        favorite: currentNote.favorite,
      });
      return;
    }

    setForm(emptyForm);
  }, [currentNote]);

  useLayoutEffect(() => {
    if (!route.params?.noteId) {
      return;
    }

    navigation.setOptions({
      headerRight: () => undefined,
    });
  }, [isViewMode, navigation, route.params?.noteId]);

  async function handleSubmit() {
    if (!user) {
      return;
    }

    if (!form.title.trim() || !form.content.trim()) {
      Alert.alert("Campos obrigatorios", "Informe o titulo e o conteudo.");
      return;
    }

    try {
      setIsSubmitting(true);
      if (route.params?.noteId) {
        await noteService.update(route.params.noteId, {
          ...form,
          title: form.title.trim(),
          content: form.content.trim(),
        });
      } else {
        await noteService.create(user.uid, {
          ...form,
          title: form.title.trim(),
          content: form.content.trim(),
        });
      }

      navigation.goBack();
    } catch {
      Alert.alert("Erro", "Nao foi possivel guardar a nota.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <KeyboardAwareScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      enableOnAndroid
      extraScrollHeight={56}
      extraHeight={180}
    >
      <View style={styles.heroCard}>
        <View style={styles.heroIcon}>
          <Feather
            name={isViewMode ? "file-text" : "edit-3"}
            size={20}
            color={colors.primaryDark}
          />
        </View>
        <View style={styles.heroTextWrap}>
          <Text style={styles.heroTitle}>
            {isViewMode ? "Visualizar nota" : route.params?.noteId ? "Editar nota" : "Nova nota"}
          </Text>
          <Text style={styles.heroSubtitle}>
            {isViewMode
              ? "Conteudo bloqueado para leitura."
              : "Atualize o conteudo da sua nota."}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Titulo</Text>
        <TextInput
          editable={!isViewMode}
          value={form.title}
          onChangeText={(title) => setForm((prev) => ({ ...prev, title }))}
          placeholder="Ex.: Reuniao de projeto"
          placeholderTextColor={colors.muted}
          style={[styles.input, isViewMode && styles.inputReadonly]}
        />

        <Text style={styles.label}>Categoria</Text>
        <View style={styles.categories}>
          {categories.map((category) => {
            const active = form.category === category;
            return (
              <Pressable
                key={category}
                disabled={isViewMode}
                onPress={() =>
                  setForm((prev) => ({
                    ...prev,
                    category: category as NoteCategory,
                  }))
                }
                style={[
                  styles.categoryChip,
                  active && styles.categoryChipActive,
                  isViewMode && styles.categoryReadonly,
                ]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    active && styles.categoryChipTextActive,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() =>
            setForm((prev) => ({ ...prev, favorite: !prev.favorite }))
          }
          disabled={isViewMode}
          style={[styles.favoriteToggle, isViewMode && styles.inputReadonly]}
        >
          <Text style={styles.favoriteToggleText}>
            {form.favorite ? "★ Marcada como favorita" : "☆ Marcar como favorita"}
          </Text>
        </Pressable>

        <Text style={styles.label}>Conteudo</Text>
        <TextInput
          editable={!isViewMode}
          multiline
          textAlignVertical="top"
          value={form.content}
          onChangeText={(content) => setForm((prev) => ({ ...prev, content }))}
          placeholder="Escreva a sua nota aqui"
          placeholderTextColor={colors.muted}
          style={[styles.textArea, isViewMode && styles.inputReadonly]}
        />

        {!isViewMode ? (
          <Button
            title={route.params?.noteId ? "Guardar alteracoes" : "Criar nota"}
            onPress={handleSubmit}
            loading={isSubmitting}
          />
        ) : null}
      </View>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  heroCard: {
    borderRadius: 24,
    padding: 18,
    backgroundColor: "#efe4d7",
    borderWidth: 1,
    borderColor: "#e0cfbc",
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#f8f1ea",
    alignItems: "center",
    justifyContent: "center",
  },
  heroTextWrap: {
    flex: 1,
  },
  heroTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "800",
  },
  heroSubtitle: {
    color: colors.primaryDark,
    fontSize: 13,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 15,
  },
  label: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 15,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
  },
  inputReadonly: {
    opacity: 0.88,
    backgroundColor: "#f8f3ee",
  },
  textArea: {
    minHeight: 200,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
  },
  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryChip: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: colors.card,
  },
  categoryChipActive: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  categoryReadonly: {
    opacity: 0.9,
  },
  categoryChipText: {
    color: colors.text,
    fontWeight: "600",
  },
  categoryChipTextActive: {
    color: "#ffffff",
  },
  favoriteToggle: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#f3d7a6",
    backgroundColor: "#fff4dc",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  favoriteToggleText: {
    color: colors.favorite,
    fontWeight: "700",
  },
});
