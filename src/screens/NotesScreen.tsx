import { Feather } from "@expo/vector-icons";
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { noteService } from "../services/noteService";
import { Note, RootStackParamList } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "Notes">;

const filterRows = [
  ["Todas", "Pessoal", "Trabalho"],
  ["Estudos", "Ideias", "Tarefas"],
] as const;

function formatNoteDate(timestamp: number) {
  const date = new Date(timestamp);

  try {
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  } catch {
    return date.toISOString().replace("T", " ").slice(0, 16);
  }
}

export function NotesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [profileOpen, setProfileOpen] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "",
      headerRight: () => null,
    });
  }, [navigation]);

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

  const userName = user?.displayName?.trim() || user?.email || "Utilizador";
  const initial = userName.charAt(0).toUpperCase();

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
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => handleDelete(noteId),
      },
    ]);
  }

  function renderNote({ item }: { item: Note }) {
    return (
      <View style={styles.noteCard}>
        <View style={styles.noteTopRow}>
          <View style={styles.noteMeta}>
            <Text style={styles.categoryTag}>{item.category}</Text>
            {item.favorite ? (
              <View style={styles.favoritePill}>
                <Feather name="star" size={12} color={colors.favorite} />
              </View>
            ) : null}
          </View>

          <View style={styles.dateChip}>
            <Feather name="calendar" size={12} color={colors.secondary} />
            <Text style={styles.dateChipText}>{formatNoteDate(item.updatedAt)}</Text>
          </View>
        </View>

        <Pressable
          onPress={() =>
            navigation.navigate("NoteEditor", { noteId: item.id, mode: "view" })
          }
        >
          <Text style={styles.noteTitle}>{item.title}</Text>
          <Text numberOfLines={2} style={styles.noteContent}>
            {item.content}
          </Text>
        </Pressable>

        <View style={styles.iconActions}>
          <Pressable
            onPress={() =>
              navigation.navigate("NoteEditor", { noteId: item.id, mode: "view" })
            }
            style={styles.iconButton}
          >
            <Feather name="eye" size={18} color={colors.secondary} />
          </Pressable>
          <Pressable
            onPress={() =>
              navigation.navigate("NoteEditor", { noteId: item.id, mode: "edit" })
            }
            style={styles.iconButton}
          >
            <Feather name="edit-2" size={18} color={colors.primaryDark} />
          </Pressable>
          <Pressable
            onPress={() => confirmDelete(item.id)}
            style={[styles.iconButton, styles.iconButtonDanger]}
          >
            <Feather name="trash-2" size={18} color={colors.danger} />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 6, 18) }]}>
      {profileOpen ? (
        <Pressable
          onPress={() => setProfileOpen(false)}
          style={styles.profileBackdrop}
        />
      ) : null}

      <View style={styles.topBar}>
        <Text style={styles.heroTitle}>SmartNotes</Text>

        <View style={styles.profileWrap}>
          <Pressable
            onPress={() => setProfileOpen((prev) => !prev)}
            style={styles.profileButton}
          >
            <Text style={styles.profileInitial}>{initial}</Text>
          </Pressable>

          {profileOpen ? (
            <View style={styles.profileMenu}>
              <Text numberOfLines={1} style={styles.profileName}>
                {userName}
              </Text>
              <Text numberOfLines={1} style={styles.profileEmail}>
                {user?.email}
              </Text>
              <Pressable
                onPress={() => {
                  setProfileOpen(false);
                  navigation.navigate("Profile");
                }}
                style={styles.profileAction}
              >
                <Feather name="user" size={16} color={colors.secondary} />
                <Text style={styles.profileActionText}>Editar dados</Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  setProfileOpen(false);
                  await logout();
                }}
                style={styles.logoutButton}
              >
                <Feather name="log-out" size={16} color={colors.danger} />
                <Text style={styles.logoutText}>Sair</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.searchWrap}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Pesquisar tarefas"
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />
        <Feather name="search" size={17} color={colors.muted} />
      </View>

      <View style={styles.filtersGrid}>
        {filterRows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.filterRow}>
            {row.map((item) => {
              const active = selectedCategory === item;

              return (
                <Pressable
                  key={item}
                  onPress={() => setSelectedCategory(item)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text
                    style={[styles.filterText, active && styles.filterTextActive]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <FlatList
        data={filteredNotes}
        keyExtractor={(item) => item.id}
        renderItem={renderNote}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="calendar" size={24} color={colors.muted} />
            <Text style={styles.emptyTitle}>Nenhuma nota encontrada</Text>
          </View>
        }
      />

      <Pressable
        onPress={() => navigation.navigate("NoteEditor", { mode: "edit" })}
        style={styles.fab}
      >
        <Feather name="plus" size={18} color="#ffffff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  profileBackdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    zIndex: 20,
  },
  heroTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: colors.text,
  },
  profileWrap: {
    position: "relative",
    alignItems: "flex-end",
    marginLeft: 12,
    zIndex: 30,
  },
  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  profileInitial: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 15,
  },
  profileMenu: {
    position: "absolute",
    top: 50,
    right: 0,
    width: 190,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 6,
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
    zIndex: 20,
  },
  profileName: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 14,
  },
  profileEmail: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 6,
  },
  profileAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    backgroundColor: "#edf3f7",
    borderWidth: 1,
    borderColor: "#d4e1ea",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  profileActionText: {
    color: colors.secondary,
    fontWeight: "700",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    backgroundColor: "#fff1ef",
    borderWidth: 1,
    borderColor: "#f3d1cb",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  logoutText: {
    color: colors.danger,
    fontWeight: "700",
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    color: colors.text,
  },
  filtersGrid: {
    gap: 8,
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterChip: {
    flex: 1,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 12,
  },
  filterTextActive: {
    color: "#ffffff",
  },
  listContent: {
    paddingBottom: 96,
    gap: 10,
  },
  noteCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  noteTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    alignItems: "flex-start",
  },
  noteMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    flex: 1,
  },
  categoryTag: {
    backgroundColor: "#f5e1d4",
    color: colors.primaryDark,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    overflow: "hidden",
    fontWeight: "700",
    fontSize: 12,
  },
  favoritePill: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#fff4dc",
    alignItems: "center",
    justifyContent: "center",
  },
  dateChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#edf3f7",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dateChipText: {
    color: colors.secondary,
    fontSize: 11,
    fontWeight: "600",
  },
  noteTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 6,
  },
  noteContent: {
    color: colors.muted,
    lineHeight: 20,
    fontSize: 13,
  },
  iconActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconButtonDanger: {
    backgroundColor: "#fff1ef",
    borderColor: "#f3d1cb",
  },
  emptyState: {
    paddingTop: 48,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
});
