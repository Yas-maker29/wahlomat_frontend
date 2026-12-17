# HTWAHL-O-MAT – FRONTEND

## Überblick
Dieses Repository enthält das Frontend des HTWahl-O-Mat-Projekts.

Das Frontend stellt die Benutzeroberfläche der Anwendung bereit und
kommuniziert über REST-Schnittstellen mit dem Backend. Es ist für die
Darstellung der Inhalte sowie die Benutzerinteraktion zuständig.

Die Anwendung basiert auf **Angular** und dient als Präsentationsschicht
der Gesamtanwendung.

---

## Projektkontext
Dieses Frontend ist Teil eines universitären Softwareprojekts mit folgendem Rahmen:

- **Modul:** Softwareentwicklungsprojekt
- **Hochschule:** HTW Berlin
- **Semester:** 3
- **Projektform:** Gruppenprojekt (8 Personen)

Ziel des Projekts ist die konzeptionelle und praktische Umsetzung einer
mehrschichtigen Softwarearchitektur unter Anwendung moderner
Softwareentwicklungs- und Versionsverwaltungspraktiken.

---

## Tech Stack

| Technologie | Version | Beschreibung |
|-------------|---------|--------------|
| **Angular** | 20.3.0 | Frontend-Framework |
| **Angular CLI** | 20.3.5 | Entwicklungstool |
| **Angular Material** | 20.2.12 | UI-Komponenten |
| **Angular CDK** | 20.2.12 | Component Dev Kit |
| **TypeScript** | 5.9.2 | Programmiersprache |
| **RxJS** | 7.8.0 | Reaktive Programmierung |
| **Zone.js** | 0.15.0 | Change Detection |
| **Prettier** | - | Code-Formatierung |


---

## Build & Projektinfrastruktur
- **Node.js** – Laufzeitumgebung für das Frontend
- **npm** – Paketmanager und Script-Ausführung
- **Angular CLI** – Entwicklung, Build und Testausführung

---

## Voraussetzungen

Bevor du mit der Installation und Ausführung des Frontends beginnst,
stelle sicher, dass die folgenden Komponenten auf deinem System
installiert sind:

**Node.js**  
- Aktuelle LTS-Version empfohlen
- Wird für Entwicklung und Build benötigt

**npm**  
- Wird mit Node.js installiert
- Dient zur Verwaltung der Abhängigkeiten

**IDE**  
Eine Entwicklungsumgebung wie Visual Studio Code oder IntelliJ IDEA wird empfohlen,
um das Projekt komfortabel bearbeiten zu können.

---

## Installation & Start

### 1. Repository klonen
**HTTPS:**
   ```bash
      git clone https://gitlab.rz.htw-berlin.de/Beheshta.Rahsepar/wahlomat_frontend.git
   ```
### 2. In das Frontend-Verzeichnis wechseln:
   ```bash
      cd frontend
   ```
### 3. Abhängigkeiten installieren:
   ```bash
      npm install
   ```
### 4. Entwicklungsserver starten:
  ```bash
     npm start
   ```
oder alternativ:
 ```bash
    ng serve
   ```
Die Anwendung ist anschließend unter folgender Adresse erreichbar:  
**[http://localhost:4200](http://localhost:4200)**

---

## Build
Erstellen eines Produktions-Builds:
```bash
   npm run build
```
Die Build-Artefakte werden im Verzeichnis `dist/` abgelegt.

---

## Tests
```bash
   npm test
```
Die Tests werden mit Karma und Jasmine ausgeführt.

---

## Projektstruktur
```text
frontend/
├── src
│   ├── app
│   │   ├── guards           # Route Guards (z. B. Zugriffsbeschränkungen)
│   │   ├── pages            # Seiten-/View-Komponenten
│   │   ├── services         # Services für API-Kommunikation & Logik
│   │   ├── shared           # Wiederverwendbare Komponenten & Hilfen
│   │   ├── app.config.ts    # Zentrale App-Konfiguration
│   │   ├── app.routes.ts    # Routing-Konfiguration
│   │   ├── app.ts           # Root-Komponente
│   │   ├── app.html         # Root-Template
│   │   ├── app.scss         # Globale Styles der App
│   │   └── app.spec.ts      # Tests der Root-Komponente
│   ├── index.html           # Einstiegspunkt der Anwendung
│   ├── main.ts              # Bootstrap der Angular-App
│   └── styles.scss          # Globale Styles
├── public                   # Statische Assets
├── angular.json             # Angular Projektkonfiguration
├── package.json             # Abhängigkeiten & Skripte
├── package-lock.json
└── README.md
```

---

## Hinweise zur Weiterentwicklung

- **Neue Komponenten, Services und Module** sollten über die Angular CLI erzeugt werden

- **Die UI-Implementierung** erfolgt konsistent mit **Angular Material**

- **Die Kommunikation mit dem Backend** erfolgt ausschließlich über definierte **REST-Schnittstellen**

---

## Zusammenarbeit & Versionsverwaltung

Die Entwicklung erfolgt teamorientiert mit Git und einer klaren
Versionsverwaltungsstrategie:

- **Branch-Strategie:**  
  Entwicklung in Feature-Branches, die per Merge Request in den `main`-Branch
  integriert werden

- **Commits:**  
  Kurze, prägnante und beschreibende Commit-Messages zur besseren Nachvollziehbarkeit

---

## Team

- Beheshta Rahsepar – Product Owner, Developer
- Dana Klesly – SCRUM-Master, Developer
- Erdelina Zenuni – Developer
- Josephine Jorzig – Developer
- Sára Ahmad – Developer
- **Yasmine (Aya) Bergaoui – Developer**
- Silan Bulut – Developer
- Jubayda Ali – Developer

### Mein Anteil (Yasmine Bergaoui)

- **UI-Design und Frontend:** Gestaltung der Benutzeroberfläche und Umsetzung von Seiten in Angular mit Angular Material
- **Datenbank:** Entwurf und Erstellung von Tabellen in PostgreSQL
- **Backend:** Implementierung von REST-Endpunkten und Service-Methoden in Spring Boot ([wahlomat_backend](https://github.com/Yas-maker29/wahlomat_backend))

---

## Hinweis

Kopie des Original-Repositorys aus dem GitLab der HTW Berlin, mit Zustimmung des Teams veröffentlicht. Studienprojekt ohne Verbindung zum offiziellen Wahl-O-Mat der Bundeszentrale für politische Bildung.
