import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "../config/firebase";
import { Note, NoteInput } from "../types";

const notesCollection = collection(db, "notes");

export const noteService = {
  subscribeToUserNotes(userId: string, callback: (notes: Note[]) => void) {
    const notesQuery = query(
      notesCollection,
      where("userId", "==", userId),
      orderBy("updatedAt", "desc")
    );

    return onSnapshot(notesQuery, (snapshot) => {
      const notes = snapshot.docs.map(
        (item) =>
          ({
            id: item.id,
            ...item.data(),
          }) as Note
      );

      callback(notes);
    });
  },

  async create(userId: string, input: NoteInput) {
    const timestamp = Date.now();

    await addDoc(notesCollection, {
      ...input,
      userId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  },

  async update(noteId: string, input: NoteInput) {
    await updateDoc(doc(db, "notes", noteId), {
      ...input,
      updatedAt: Date.now(),
    });
  },

  async remove(noteId: string) {
    await deleteDoc(doc(db, "notes", noteId));
  },
};
