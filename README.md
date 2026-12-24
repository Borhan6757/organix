# ORGANIX — ধনু মিয়ার বাপের বাড়ি একতা সংঘ

বাংলা ও ইংরেজি সমর্থিত, মোবাইল-উপযোগী সাংগঠনিক ব্যবস্থাপনা ওয়েব অ্যাপের প্রাথমিক সংস্করণ।

## এই স্টার্টার সংস্করণে যা আছে
- Responsive web dashboard ও PWA manifest
- বাংলা/ইংরেজি ভাষা পরিবর্তন
- Firebase Email/Password login সংযোগের কাঠামো
- Role-aware navigation (admin, president, general_secretary, treasurer, member)
- সদস্য, কার্যক্রম ও অনুমোদনের সারাংশ দেখানোর Firestore listener
- প্রাথমিক Firestore security rules
- Public/private page structure-এর ভিত্তি

**গুরুত্বপূর্ণ:** এটি একটি starter scaffold; পূর্ণাঙ্গ প্রোডাকশন সিস্টেম নয়। Finance approval workflow, CRUD forms, reports, file uploads, audit logging এবং account provisioning এখনো তৈরি/পরীক্ষা করা বাকি।

## প্রয়োজন
- Node.js LTS
- Firebase account
- Firebase project (Spark/free plan দিয়ে শুরু করা যায়; usage quota প্রযোজ্য)

## চালানোর নিয়ম
1. ZIP extract করুন।
2. project folder-এ terminal খুলুন।
3. `npm install`
4. Firebase Console-এ project তৈরি করুন।
5. Authentication > Sign-in method থেকে Email/Password চালু করুন।
6. Firestore Database তৈরি করুন।
7. Firebase project settings থেকে Web App config কপি করে `src/firebase.js`-এর placeholder-গুলো প্রতিস্থাপন করুন।
8. `npm run dev` চালিয়ে স্থানীয়ভাবে পরীক্ষা করুন।
9. `npm run build` দিয়ে production build তৈরি করুন।

## প্রথম admin তৈরি
- Firebase Authentication থেকে প্রথম admin user তৈরি করুন।
- তার UID কপি করুন।
- Firestore-এ `users/{UID}` document তৈরি করুন:
```json
{
  "name": "প্রশাসক",
  "email": "admin@example.com",
  "role": "admin",
  "status": "active",
  "preferredLanguage": "bn"
}
```
এই user document-টি trusted administrator setup হিসেবে হাতে তৈরি করতে হবে। সাধারণ user client থেকে role নিজে তৈরি/পরিবর্তন করতে পারবে না।

## Firestore collection schema (প্রস্তাবিত)

### users/{uid}
`name, email, role, status, preferredLanguage, memberId, createdAt`

Role values: `admin`, `president`, `general_secretary`, `treasurer`, `member`

### members/{memberId}
`memberCode, fullNameBn, fullNameEn, photoUrl, phone, email, address, joinedAt, status, userUid, notes`

### committees/{committeeId}
`nameBn, nameEn, committeeType, startDate, endDate, status`

### positions/{positionId}
`committeeId, memberId, titleBn, titleEn, responsibility, startDate, endDate`

### meetings/{meetingId}
`title, meetingDate, venue, agenda[], minutes, decisions[], createdBy, createdAt`

### attendance/{attendanceId}
`meetingId, memberId, status, recordedAt`

### notices/{noticeId}
`titleBn, titleEn, bodyBn, bodyEn, publishedAt, audience, createdBy, status`

### projects/{projectId}
`titleBn, titleEn, description, startDate, endDate, budget, status, leadMemberId, reportUrl`

### transactions/{transactionId}
`type, category, amount, transactionDate, description, receiptUrl, createdBy, createdAt`
Financial entries should be immutable. Corrections should be recorded as reversal/correction entries, not overwritten.

### approvals/{approvalId}
`transactionId, status, presidentDecision, secretaryDecision, createdAt, updatedAt`
A transaction is approved only when both president and general secretary have independently approved it. Implement this check in a trusted backend (Cloud Function/server) before marking a transaction final.

### documents/{documentId}
`title, category, storagePath, visibility, uploadedBy, uploadedAt`

### audit_logs/{logId}
`actorUid, action, collection, documentId, timestamp, beforeSummary, afterSummary`
Write audit events from trusted backend code; do not permit client writes.

## Security notes
- Deploy `firestore.rules` before adding real member data.
- Do not grant broad write access to all signed-in users.
- Do not store passwords in Firestore.
- Do not expose private member details or finance records on public pages.
- The starter rules are a baseline, not a complete security audit.
- For two-person financial approval, enforce independent approvals on a trusted backend. Do not rely only on frontend checks.
- Back up Firestore data regularly and test restore procedures.
- Do not enter real sensitive member information until access rules have been reviewed and tested.

## PWA note
The manifest provides install metadata. For full offline caching and install prompt polish, add a service worker in a later iteration. Hosting must use HTTPS for normal PWA installation.
