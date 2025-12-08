# Firebase Authentication Setup Guide

## 🔥 Step-by-Step Setup (GRATIS!)

### 1. Enable Firebase Authentication

1. Buka [Firebase Console](https://console.firebase.google.com/)
2. Pilih project: **netflix-presence-system**
3. Klik **Authentication** di sidebar kiri
4. Klik **Get Started**
5. Pilih **Email/Password** sign-in method
6. Toggle **Enable** → Save

### 2. Create User Account

Di Firebase Console → Authentication → Users:

1. Klik **Add User**
2. Email: `luffylord260@gufvx.com`
3. Password: `loginaja22`
4. Klik **Add User**

**DONE!** Sekarang extension bisa dipake.

---

## 📦 File Structure

```
netflix-profile-locker/
├── manifest.json
├── background.js
├── firebase.js          (Updated with auth)
├── login.html           (NEW - Login page)
├── login.js             (NEW - Login logic)
├── popup.html           (Updated with logout)
├── popup.js             (Updated with auth check)
├── content.js
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```

---

## 🔒 How Authentication Works

### First Time (Install):
```
1. User installs extension
2. Clicks extension icon
3. Shows LOGIN PAGE (login.html)
4. Enter: luffylord260@gufvx.com + loginaja22
5. Firebase validates credentials
6. Token saved to chrome.storage.local
7. Redirects to popup.html
```

### Next Time (Already Logged In):
```
1. User clicks extension icon
2. Checks chrome.storage.local for auth token
3. Token valid? → Show popup.html directly
4. Token expired/invalid? → Show login.html
```

### Logout:
```
1. Click "Logout" button in popup
2. Clears chrome.storage.local
3. Redirects to login.html
```

---

## 🎯 Security Features

✅ **Token Expiration**: Auto-logout after 1 hour
✅ **Secure Storage**: Credentials stored in Chrome's encrypted storage
✅ **Firebase Security Rules**: Only authenticated users can access data
✅ **No Hardcoded Passwords**: Uses Firebase Auth API
✅ **Error Handling**: User-friendly error messages

---

## 🚀 Deploy to Chrome Web Store

### Preparation:

1. **Create Icons** (if not exist):
   - 16x16px → icon16.png
   - 32x32px → icon32.png
   - 48x48px → icon48.png
   - 128x128px → icon128.png

2. **Test Locally**:
   - Load unpacked extension
   - Test login/logout
   - Test profile locking
   - Test with multiple browsers

3. **Create ZIP**:
   ```bash
   zip -r netflix-profile-locker.zip . -x "*.git*" "node_modules/*" "*.DS_Store"
   ```

### Upload to Chrome Web Store:

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
2. Pay **$5 one-time fee** (kalo belum)
3. Click **New Item**
4. Upload ZIP file
5. Fill in details:
   - **Name**: Netflix Profile Locker
   - **Description**: Manage shared Netflix profiles with real-time presence system
   - **Category**: Productivity
   - **Privacy Policy**: (optional for private use)
6. Choose **Visibility**: 
   - **Private** (only people with link)
   - Or **Unlisted** (hidden from search)
7. Submit for review

### Share with Friends:

Send them the Chrome Web Store link, they install it, and login with:
- Email: `luffylord260@gufvx.com`
- Pass: `loginaja22`

---

## 💰 Cost Breakdown

| Service | Free Tier | Your Usage | Cost |
|---------|-----------|------------|------|
| Firebase Realtime DB | 1GB storage, 10GB/month bandwidth | ~1MB storage, <100MB bandwidth | **FREE** |
| Firebase Auth | 10k verifications/month | <50 users | **FREE** |
| Chrome Web Store | $5 one-time | One-time payment | **$5 ONLY** |

**Total Cost**: $5 (one-time) + $0/month = **GRATIS!** ✅

---

## 🔐 Adding More Users

If you want to add more friends:

1. Firebase Console → Authentication → Users
2. Click **Add User**
3. Create new email/password
4. Give credentials to your friend
5. They login with their own credentials

OR keep using the same shared credentials (simpler).

---

## 🛡️ Firebase Security Rules (Optional)

To prevent unauthorized access to your database:

Firebase Console → Realtime Database → Rules:

```json
{
  "rules": {
    "profiles": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

This ensures only logged-in users can read/write profiles.

---

## 🎉 You're Done!

Your extension now has:
- ✅ Authentication (login required)
- ✅ Persistent login (no need to re-login)
- ✅ Logout functionality
- ✅ Real-time profile syncing
- ✅ Auto-release on close
- ✅ Max 4 device limit
- ✅ Ready for Chrome Web Store

Deploy and share with your friends! 🚀