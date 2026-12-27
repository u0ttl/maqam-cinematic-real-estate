# Data Safety, Content Rating & Closed Testing Checklist — MAQAM

## 1. Google Play Data Safety (Declaration Alignment)
| Category | Collected? | Shared? | Purpose | Encrypted in transit? | Deletion available? |
| :--- | :---: | :---: | :--- | :---: | :---: |
| **Personal info (Name, Email, Phone)** | Optional (only if user submits Contact/Tour form) | No | Demo inquiry / tour request handling (stored in Firestore `maqam-db`) | Yes (HTTPS/TLS) | Yes (via WhatsApp/Instagram request) |
| **App activity / Favorites** | Local (`localStorage`); synced only if user signs into Google Auth | No | User shortlist & comparison | Yes (HTTPS/TLS) | Yes (sign out / clear app data) |
| **Financial / Payment / Location / Contacts / Camera** | No | No | Not requested | — | — |
| **Ad ID / Trackers** | No | No | Zero advertising SDKs | — | — |

## 2. Permissions (`AndroidManifest.xml`)
- `android.permission.INTERNET` — Fetch catalog & sync forms over HTTPS (`usesCleartextTraffic="false"`).
- `android.permission.ACCESS_NETWORK_STATE` — Show offline banner via `@capacitor/network`.

## 3. Content Rating (IARC Preparation)
- **Category:** Reference / Utility / Lifestyle
- **Violence, Gambling, Adult Content, UGC chat, Drugs, Weapons:** None.
- **Expected rating:** Everyone / PEGI 3 (verify inside Play Console questionnaire when publishing).

## 4. Closed Testing & Release Checklist (Future Play Console Submission)
1. Create Google Play Console Developer account (one-time $25 fee — requires owner approval).
2. Add app with package ID `run.cloud.maqama.app` (never change after first upload).
3. Upload **`releases/MAQAM-v4.3.0-release.aab`** signed with the backed-up `maqam-release.jks`.
4. Note: For personal developer accounts created after Nov 2023, Google Play typically requires **12–20 opted-in testers running a Closed Test for 14 consecutive days** before granting production access.
5. Configure Privacy Policy URL: `https://maqama.cloud.run/privacy`.
6. Complete Data Safety & IARC forms using Sections 1–3 above.
7. Run physical Android device QA (back button, safe areas, rotation, offline reopen, 3D masterplan, upgrade over v4.2.0 preserving favorites).
8. Optional: Enroll in **Play App Signing** while keeping the local encrypted upload keystore backup safe.
