import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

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
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.label}>Titulo</Text>
          <TextInput
            value={form.title}
            onChangeText={(title) => setForm((prev) => ({ ...prev, title }))}
            placeholder="Ex.: Reuniao de projeto"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />

          <Text style={styles.label}>Categoria</Text>
          <View style={styles.categories}>
            {categories.map((category) => {
              const active = form.category === category;
              return (
                <Pressable
                  key={category}
                  onPress={() =>
                    setForm((prev) => ({
                      ...prev,
                      category: category as NoteCategory,
                    }))
                  }
                  style={[styles.categoryChip, active && styles.categoryChipActive]}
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
            style={styles.favoriteToggle}
          >
            <Text style={styles.favoriteToggleText}>
              {form.favorite ? "★ Marcada como favorita" : "☆ Marcar como favorita"}
            </Text>
          </Pressable>

          <Text style={styles.label}>Conteudo</Text>
          <TextInput
            multiline
            textAlignVertical="top"
            value={form.content}
            onChangeText={(content) => setForm((prev) => ({ ...prev, content }))}
            placeholder="Escreva a sua nota aqui"
            placeholderTextColor={colors.muted}
            style={styles.textArea}
          />

          <Button
            title={route.params?.noteId ? "Guardar alteracoes" : "Criar nota"}
            onPress={handleSubmit}
            loading={isSubmitting}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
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
    gap: 10,
  },
  categoryChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.card,
  },
  categoryChipActive: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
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
