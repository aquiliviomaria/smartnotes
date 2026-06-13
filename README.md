# SMARTNOTES

Aplicacao mobile de notas pessoais com autenticacao por email/senha e sincronizacao em nuvem com Firebase.

## Stack

- React Native com Expo
- TypeScript
- Firebase Authentication
- Cloud Firestore

## Funcionalidades implementadas

- Registo, login, logout e recuperacao de palavra-passe
- CRUD de notas por utilizador autenticado
- Pesquisa por titulo e conteudo
- Categorizacao de notas
- Marcacao de notas favoritas
- Sincronizacao em tempo real com Firestore

## Configuracao

1. Instale as dependencias:

```bash
npm install
```

2. Copie `.env.example` para `.env` e preencha com as credenciais do seu projeto Firebase.

3. No Firebase Console:

- Crie um projeto
- Ative `Authentication` com o provider `Email/Password`
- Crie uma base `Cloud Firestore` em modo de producao ou teste
- Publique as regras do arquivo `firestore.rules`
- Adicione um app Expo/Web para obter as credenciais usadas no `.env`

4. Execute a app:

```bash
npm run start
```

5. Abra no Expo Go no Android/iPhone ou use o emulador.

## Teste rapido

1. Crie uma conta nova na tela de registo.
2. Faça login.
3. Crie uma nota com titulo, categoria e conteudo.
4. Edite a nota e marque como favorita.
5. Use a pesquisa e o filtro por categoria.
6. Exclua a nota para validar o CRUD.

## Estrutura de dados

Cada nota guarda:

- `userId`
- `title`
- `content`
- `category`
- `favorite`
- `createdAt`
- `updatedAt`

## Regras recomendadas do Firestore

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /notes/{noteId} {
      allow read, update, delete: if request.auth != null
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null
        && request.auth.uid == request.resource.data.userId;
    }
  }
}
```
