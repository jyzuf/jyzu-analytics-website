# Jyzu Analytics - Instagram Transcription Hub

Eine moderne, interaktive Website für Jyzu Analytics mit Backend-Datenbank für Waitlist-Tracking.

## 🚀 Features

- **Isometrisches 3D Design** inspiriert vom Roadmap-Bild
- **Live Waitlist-Tracking** mit SQLite-Datenbank
- **PayPal-Integration** für Early Access (€5)
- **Responsive Design** für alle Geräte
- **Real-time Statistiken** für Waitlist-Signups

## 📊 Backend-Features

- **SQLite-Datenbank** für persistente Datenspeicherung
- **API-Endpoints** für Statistiken und Tracking
- **Automatische Statistiken** (Total Clicks, Unique Visitors)
- **Plan-Verteilung** Tracking
- **IP-basierte Unique Visitor** Erkennung

## 🛠️ Installation

### Voraussetzungen
- Node.js (v14 oder höher)
- npm oder yarn

### Setup

1. **Abhängigkeiten installieren:**
```bash
npm install
```

2. **Server starten:**
```bash
npm start
```

3. **Entwicklungsserver (mit Auto-Reload):**
```bash
npm run dev
```

4. **Website öffnen:**
```
http://localhost:3000
```

5. **Admin-Dashboard öffnen:**
```
http://localhost:3000/admin
```
**Passwort:** `jyzu2024`

## 📡 API-Endpoints

### Public Endpoints

#### GET `/api/stats`
Gibt aktuelle Statistiken zurück:
```json
{
  "totalClicks": 42,
  "uniqueVisitors": 38,
  "lastUpdated": "2024-01-15T10:30:00.000Z"
}
```

#### POST `/api/track-click`
Trackt einen Waitlist-Click:
```json
{
  "email": "user@example.com",
  "plan": "starter",
  "instagram": "@username"
}
```

#### GET `/api/recent-clicks`
Gibt die letzten Clicks zurück (Standard: 10):
```
GET /api/recent-clicks?limit=20
```

#### GET `/api/plan-stats`
Gibt Plan-Verteilung zurück:
```json
[
  {"plan": "starter", "count": 15},
  {"plan": "growth", "count": 12},
  {"plan": "creator", "count": 8}
]
```

### Admin Endpoints

#### GET `/api/admin/analytics`
Gibt detaillierte Analytics zurück:
```json
{
  "totalClicks": [{"count": 42}],
  "uniqueVisitors": [{"count": 38}],
  "planDistribution": [...],
  "dailySignups": [...],
  "recentSignups": [...]
}
```

#### GET `/api/admin/signups`
Gibt detaillierte Signup-Daten zurück:
```
GET /api/admin/signups?limit=50&offset=0
```

#### GET `/api/admin/export`
Exportiert alle Daten als CSV-Datei.

#### GET `/api/admin/health`
Gibt System-Status zurück:
```json
{
  "status": "healthy",
  "database": "connected",
  "totalRecords": 42,
  "uptime": 3600
}
```

## 🗄️ Datenbank

Die SQLite-Datenbank (`waitlist.db`) wird automatisch erstellt und enthält:

- **waitlist_clicks**: Alle Waitlist-Signups mit Metadaten
- **statistics**: Aggregierte Statistiken

## 🎨 Frontend-Features

- **Live-Statistiken**: Automatische Updates bei neuen Signups
- **PayPal-Redirect**: Direkte Weiterleitung zu PayPal
- **Form-Validation**: Client-seitige Validierung
- **Responsive Design**: Mobile-optimiert
- **Smooth Animations**: CSS-Animationen und Übergänge

## 📱 Verwendung

1. **Website besuchen**: `http://localhost:3000`
2. **Waitlist-Formular ausfüllen**: Email, Plan, Instagram (optional)
3. **Submit klicken**: Daten werden in Datenbank gespeichert
4. **PayPal-Redirect**: Weiterleitung zu PayPal für €5 Early Access
5. **Live-Updates**: Statistiken werden automatisch aktualisiert

## 🔧 Konfiguration

### Umgebungsvariablen:
- `PORT`: Server-Port (Standard: 3000)
- `NODE_ENV`: Entwicklung/Produktion

### Datenbank:
Die SQLite-Datenbank wird automatisch im Projektverzeichnis erstellt.

## 📈 Monitoring

Die Website zeigt live:
- **Total Waitlist Signups**: Anzahl aller Anmeldungen
- **Unique Visitors**: Eindeutige Besucher (IP-basiert)
- **Real-time Updates**: Automatische Aktualisierung bei neuen Signups

## 🔐 Admin-Dashboard

### **Features:**
- **📊 Live-Statistiken**: Total Signups, Unique Visitors, Revenue Estimate, Conversion Rate
- **📈 Interaktive Charts**: Plan-Verteilung (Doughnut Chart), Tägliche Signups (Line Chart)
- **📋 Signups-Tabelle**: Alle Anmeldungen mit Details (Email, Plan, Instagram, IP, Zeitstempel)
- **📤 CSV-Export**: Alle Daten als CSV-Datei herunterladen
- **🔄 Auto-Refresh**: Automatische Aktualisierung alle 30 Sekunden
- **📱 Responsive Design**: Funktioniert auf Desktop und Mobile

### **Zugriff:**
```
URL: http://localhost:3000/admin
Passwort: jyzu2024
```

### **Dashboard-Sektionen:**
1. **Stats Overview**: Hauptkennzahlen in Cards
2. **Charts**: Plan-Verteilung und tägliche Trends
3. **Recent Signups**: Tabelle mit allen Anmeldungen
4. **Analytics**: Top Plans, Signup Trends, System Status

## 🚀 Deployment

Für Produktions-Deployment:

1. **Environment Variables setzen:**
```bash
export NODE_ENV=production
export PORT=3000
```

2. **Server starten:**
```bash
npm start
```

3. **Reverse Proxy** (optional) mit Nginx oder Apache

## 📞 Kontakt

- **Email**: jyzustudio@gmail.com
- **Discord**: [Join Jyzu Academy](https://discord.gg/JgcFh3wANk)

## 📄 Lizenz

MIT License - Siehe LICENSE Datei für Details.
