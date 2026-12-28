# Etapele realizate – Configurarea backend-ului

- Crearea directorului separat `backend` pentru partea de server.
- Instalarea tehnologiilor și dependențelor:
  - Node.js
  - Express
  - Sequelize
  - SQLite
  - Sequelize CLI
  - dotenv
  - cors
  - bcrypt
  - jsonwebtoken
  - Multer – gestionarea încărcării fișierelor;
  - Archiver – crearea arhivelor ZIP.

- Crearea structurii directoarelor:
  - config
  - models
  - migrations
  - seeders
  - src/controllers
  - src/middleware
  - src/routes
  - src/services
  - src/config
  - src/uploads – stocarea documentelor încărcate;
  - directoare dedicate gestionării folderelor.

- Crearea fișierelor de configurare:
  - `.env` – variabile de mediu;
  - `.env.example` – exemplu pentru variabilele de mediu;
  - `.gitignore` – excluderea fișierelor sensibile și a dependențelor;
  - `.sequelizerc` – configurarea căilor utilizate de Sequelize CLI.

- Stabilirea mediilor de lucru:
  - development – dezvoltare;
  - test – testare;
  - production – producție.

- Pregătirea configurării conexiunii dintre Sequelize și baza de date SQLite.

# Etapele realizate – Implementarea gestionării documentelor și fișierelor

## 1. Încărcarea documentelor (Upload)

- Implementarea funcționalității de încărcare a documentelor folosind Multer.
- Configurarea directorului în care sunt salvate fișierele încărcate.
- Generarea automată a unor nume unice pentru fișiere, pentru evitarea suprascrierii accidentale.
- Configurarea tipurilor de fișiere acceptate:
  - PDF;
  - JPG/JPEG;
  - PNG;
  - DOC;
  - DOCX.
- Limitarea dimensiunii fișierelor la maximum 10 MB.
- Implementarea validării tipului și dimensiunii fișierelor.
- Implementarea endpointului POST `/api/files/upload`.
- Integrarea funcționalității de upload în interfața frontend.
- Afișarea mesajelor de succes și de eroare în urma încărcării documentelor.

## 2. Listarea documentelor (Read)

- Implementarea funcționalității de listare a documentelor existente.
- Preluarea informațiilor despre fișiere din directorul de stocare.
- Obținerea următoarelor informații:
  - numele intern al fișierului;
  - extensia;
  - dimensiunea;
  - data încărcării.
- Implementarea endpointului GET `/api/files`.
- Conectarea frontendului la backend pentru afișarea documentelor existente.

## 3. Căutarea și filtrarea documentelor

- Implementarea căutării documentelor după nume.
- Implementarea filtrării documentelor după extensie.
- Posibilitatea aplicării simultane a căutării și filtrării.
- Utilizarea parametrilor de interogare:
  - `search` – termenul căutat;
  - `type` – extensia documentului.
- Implementarea endpointului GET `/api/files?search=...&type=...`.
- Conectarea câmpului de căutare și a selectorului de extensii din frontend la backend.

## 4. Descărcarea documentelor (Download)

- Implementarea funcționalității de descărcare a documentelor existente.
- Verificarea existenței fișierului înainte de descărcare.
- Validarea numelui fișierului transmis prin URL.
- Gestionarea erorilor în cazul în care documentul nu există.
- Implementarea endpointului GET `/api/files/download/:fileName`.

## 5. Exportul documentelor

- Instalarea și configurarea bibliotecii Archiver.
- Implementarea exportului documentelor într-o arhivă ZIP.
- Selectarea fișierelor existente în directorul de upload.
- Excluderea fișierelor auxiliare din arhivă.
- Gestionarea erorilor apărute în timpul arhivării.
- Implementarea endpointului GET `/api/files/export`.
- Descărcarea arhivei ZIP generate.

## 6. Ștergerea documentelor (Delete)

- Implementarea funcționalității de ștergere a documentelor.
- Verificarea validității numelui și existenței fișierului.
- Ștergerea fizică a documentului din directorul de stocare.
- Implementarea endpointului DELETE `/api/files/:fileName`.
- Integrarea funcționalității în frontend prin butonul de ștergere.
- Solicitarea confirmării înainte de ștergere.
- Actualizarea automată a listelor de documente după ștergere.

## 7. Înlocuirea documentelor (Update)

- Implementarea funcționalității de înlocuire a conținutului unui document existent.
- Verificarea existenței documentului care urmează să fie înlocuit.
- Utilizarea middleware-ului Multer pentru încărcarea noului fișier.
- Păstrarea numelui intern al documentului existent.
- Implementarea endpointului PUT `/api/files/:fileName`.
- Integrarea funcționalității de înlocuire în frontend.
- Actualizarea listei documentelor după înlocuire.
- Afișarea mesajelor de succes și de eroare.

# Etapele realizate – Gestionarea folderelor

## 1. Crearea folderelor (Create)

- Implementarea funcționalității de creare a folderelor.
- Validarea numelui folderului.
- Verificarea existenței folderelor cu același nume.
- Crearea directoarelor pentru organizarea documentelor.

## 2. Listarea folderelor (Read)

- Implementarea funcționalității de afișare a folderelor existente.
- Preluarea listei folderelor din sistemul de stocare.

## 3. Redenumirea folderelor (Update)

- Implementarea funcționalității de redenumire a folderelor.
- Verificarea existenței folderului.
- Validarea noului nume.
- Prevenirea duplicării numelor folderelor.

## 4. Ștergerea folderelor (Delete)

- Implementarea funcționalității de ștergere a folderelor.
- Verificarea existenței folderului.
- Prevenirea ștergerii folderelor care conțin documente.

## 5. Integrarea folderelor în frontend

- Afișarea listei folderelor în interfață.
- Implementarea formularelor și butoanelor pentru operațiile CRUD.
- Adăugarea selectorului de folder în formularul de încărcare a documentelor.
- Conectarea operațiilor de gestionare a folderelor la backend.
- Actualizarea interfeței după efectuarea operațiilor.

# Etape rămase – Integrarea bazei de date și completarea funcționalităților

- Integrarea modelelor și migrațiilor Sequelize realizate pentru proiect.
- Salvarea persistentă a metadatelor documentelor:
  - numele original;
  - numele intern;
  - extensia și tipul documentului;
  - dimensiunea;
  - data încărcării;
  - autorul;
  - folderul asociat.
- Implementarea gestionării versiunilor documentelor.
- Salvarea istoricului modificărilor și al versiunilor.
- Adaptarea operațiilor CRUD pentru fișiere astfel încât să utilizeze baza de date.
- Adaptarea operațiilor CRUD pentru foldere la modelele și relațiile din baza de date.
- Implementarea asocierii persistente dintre documente și foldere.
- Îmbunătățirea căutării și filtrării pe baza metadatelor salvate.
- Sincronizarea operațiilor de upload, înlocuire și ștergere cu înregistrările din baza de date.