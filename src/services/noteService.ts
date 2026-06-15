import { db } from "../config/firebase";
import { Note, NoteInput } from "../types";

export const noteService = {
  subscribeToUserNotes(userId: string, callback: (notes: Note[]) => void) {
    return db
      .collection("notes")
      .where("userId", "==", userId)
      .onSnapshot(
        (snapshot) => {
          const notes = snapshot.docs
            .map((item) => ({ id: item.id, ...item.data() } as Note))
            .sort((a, b) => b.updatedAt - a.updatedAt);

          callback(notes);
        },
        (error) => {
          console.error("Falha ao carregar notas:", error);
          callback([]);
        }
      );
  },

  async create(userId: string, input: NoteInput) {
    const timestamp = Date.now();
    await db.collection("notes").add({
      ...input,
      userId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  },

  async update(noteId: string, input: NoteInput) {
    await db.collection("notes").doc(noteId).update({
      ...input,
      updatedAt: Date.now(),
    });
  },

  async remove(noteId: string) {
    await db.collection("notes").doc(noteId).delete();
  },
};
