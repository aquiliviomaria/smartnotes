export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Notes: undefined;
  Profile: undefined;
  NoteEditor:
    | {
        noteId?: string;
        mode?: "view" | "edit";
      }
    | undefined;
};

export type NoteCategory =
  | "Pessoal"
  | "Trabalho"
  | "Estudos"
  | "Ideias"
  | "Tarefas";

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  category: NoteCategory;
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface NoteInput {
  title: string;
  content: string;
  category: NoteCategory;
  favorite: boolean;
}
