import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  GestureResponderEvent,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { colors, categories } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { noteService } from "../services/noteService";
import { Note, RootStackParamList } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "Notes">;

function formatNoteDate(timestamp: number) {
  const date = new Date(timestamp);

  try {
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
  } catch {
    return date.toISOString().replace("T", " ").slice(0, 16);
  }
}

export function NotesScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={logout} style={styles.headerButton}>
          <Text style={styles.headerButtonText}>Sair</Text>
        </Pressable>
      ),
    });
  }, [logout, navigation]);

  useEffect(() => {
    if (!user) {
      return;
    }

    const unsubscribe = noteService.subscribeToUserNotes(user.uid, setNotes);
    return unsubscribe;
  }, [user]);

  const filteredNotes = useMemo(() => {
    const normalized = search.trim().toLowerCase();

    return notes.filter((note) => {
      const matchesCategory =
        selectedCategory === "Todas" || note.category === selectedCategory;
      const matchesSearch =
        !normalized ||
        note.title.toLowerCase().includes(normalized) ||
        note.content.toLowerCase().includes(normalized);

      return matchesCategory && matchesSearch;
    });
  }, [notes, search, selectedCategory]);

  async function handleDelete(noteId: string) {
    try {
      await noteService.remove(noteId);
    } catch {
      Alert.alert("Erro", "Nao foi possivel excluir a nota.");
    }
  }

  function confirmDelete(noteId: string) {
    Alert.alert("Excluir nota", "Deseja remover esta nota?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => handleDelete(noteId) },
    ]);
  }

  function handleDeletePress(event: GestureResponderEvent, noteId: string) {
    event.stopPropagation();
    confirmDelete(noteId);
  }

  function renderNote({ item }: { item: Note }) {
    return (
      <Pressable
        onPress={() => navigation.navigate("NoteEditor", { noteId: item.id })}
        style={styles.noteCard}
      >
        <View style={styles.noteHeader}>
          <View style={styles.noteMeta}>
            <Text style={styles.categoryTag}>{item.category}</Text>
            {item.favorite ? <Text style={styles.favorite}>★ Favorita</Text> : null}
          </View>
          <Pressable onPress={(event) => handleDeletePress(event, item.id)}>
            <Text style={styles.delete}>Excluir</Text>
          </Pressable>
        </View>
        <Text style={styles.noteTitle}>{item.title}</Text>
        <Text numberOfLines={3} style={styles.noteContent}>
          {item.content}
        </Text>
        <Text style={styles.timestamp}>
          Atualizada em {formatNoteDate(item.updatedAt)}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>As suas notas</Text>
        <Text style={styles.heroSubtitle}>
          Pesquise, filtre por categoria e mantenha tudo sincronizado.
        </Text>
      </View>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Pesquisar por titulo ou conteudo"
        placeholderTextColor={colors.muted}
        style={styles.searchInput}
      />

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={["Todas", ...categories]}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.filters}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setSelectedCategory(item)}
            style={[
              styles.filterChip,
              selectedCategory === item && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                selectedCategory === item && styles.filterTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        )}
      />

      <FlatList
        data={filteredNotes}
        keyExtractor={(item) => item.id}
        renderItem={renderNote}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Nenhuma nota encontrada</Text>
            <Text style={styles.emptySubtitle}>
              Crie uma nova nota ou ajuste a pesquisa e os filtros.
            </Text>
          </View>
        }
      />

      <Pressable
        onPress={() => navigation.navigate("NoteEditor")}
        style={styles.fab}
      >
        <Text style={styles.fabText}>+ Nova nota</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  hero: {
    gap: 4,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.text,
  },
  heroSubtitle: {
    color: colors.muted,
    lineHeight: 20,
  },
  searchInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    marginBottom: 12,
  },
  filters: {
    gap: 10,
    paddingBottom: 12,
  },
  filterChip: {
    backgroundColor: colors.surface,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.text,
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#ffffff",
  },
  listContent: {
    paddingBottom: 120,
    gap: 12,
  },
  noteCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  noteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  noteMeta: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    flexWrap: "wrap",
  },
  categoryTag: {
    backgroundColor: "#f5e1d4",
    color: colors.primaryDark,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    overflow: "hidden",
    fontWeight: "700",
  },
  favorite: {
    color: colors.favorite,
    fontWeight: "700",
  },
  delete: {
    color: colors.danger,
    fontWeight: "700",
  },
  noteTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  noteContent: {
    color: colors.muted,
    lineHeight: 22,
  },
  timestamp: {
    color: colors.muted,
    fontSize: 12,
  },
  emptyState: {
    paddingTop: 40,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  emptySubtitle: {
    color: colors.muted,
    textAlign: "center",
    lineHeight: 20,
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 24,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 16,
    elevation: 4,
  },
  fabText: {
    color: "#ffffff",
    fontWeight: "800",
  },
  headerButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  headerButtonText: {
    color: colors.secondary,
    fontWeight: "700",
  },
});
