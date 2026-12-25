/* Optional Google sign-in. Each person's progress lives in one Firestore document: users/{their id}. */
const CDN = "https://www.gstatic.com/firebasejs/13.5.1/";
const $ = id => document.getElementById(id);
const say = t => { $("a-msg").textContent = t; };

if (window.FIREBASE_CONFIG) start().catch(() => {
  $("account").hidden = false; $("a-in").hidden = true;
  say("Sign-in couldn't load. Your ticks are saved in this browser for now.");
});

async function start(){
  const [A, U, D] = await Promise.all(["app","auth","firestore"].map(n => import(CDN + "firebase-" + n + ".js")));
  const app = A.initializeApp(window.FIREBASE_CONFIG);
  const auth = U.getAuth(app);
  const db = D.initializeFirestore(app, {localCache: D.persistentLocalCache({tabManager: D.persistentMultipleTabManager()})});
  const provider = new U.GoogleAuthProvider();
  provider.setCustomParameters({prompt:"select_account"});

  $("account").hidden = false; $("privacy").hidden = false;
  // Google refuses sign-in inside these apps' built-in browsers
  const inApp = /Instagram|FBAN|FBAV|LinkedInApp/i.test(navigator.userAgent);
  let stop = null;

  const failed = () => say("Couldn't save to your account. Check your connection and reload.");
  const count = s => Object.keys(s.done).length + Object.keys(s.rev).length;

  U.onAuthStateChanged(auth, user => {
    if (stop) { stop(); stop = null; }
    $("a-in").hidden = !!user; $("a-out").hidden = !user; $("a-del").hidden = !user;
    if (!user) {
      Sheet.show(Sheet.guest(), null);
      $("where").textContent = "Your ticks are saved in this browser only";
      say(inApp ? "To sign in, open this page in Chrome or Safari." : "Optional. Keeps your progress on every device.");
      $("a-in").hidden = inApp;
      return;
    }
    const ref = D.doc(db, "users", user.uid);
    const cloud = {
      set: (kind, slug, on) => D.setDoc(ref, {[kind]: {[slug]: on ? 1 : D.deleteField()}}, {merge:true}).catch(failed),
      merge: s => {
        // leave out empty maps: merging one would wipe what the account already has
        const d = {};
        for (const k of ["done","rev"]) if (Object.keys(s[k]).length) d[k] = s[k];
        return D.setDoc(ref, d, {merge:true}).catch(failed);
      }
    };
    Sheet.show({done:{}, rev:{}}, cloud);
    $("where").textContent = "Your progress is saved to your account";
    say("Signed in as " + (user.email || user.displayName));

    // Ticks made before signing in: ask, because on a shared browser they may be someone else's
    const g = Sheet.guest();
    if (count(g) && confirm("This browser has progress saved without an account. Add it to " + (user.email || "your account") + "?\n\nChoose Cancel if it belongs to someone else.")) {
      cloud.merge(g); Sheet.clearGuest();
    }
    stop = D.onSnapshot(ref, s => {
      const d = s.data() || {};
      Sheet.show({done:d.done || {}, rev:d.rev || {}}, cloud);
    }, () => say("Couldn't load your progress. Check your connection and reload."));
  });

  $("a-in").addEventListener("click", async () => {
    try { await U.signInWithPopup(auth, provider); }
    catch(e) {
      if (e.code === "auth/popup-blocked") say("Your browser blocked the sign-in window. Allow pop-ups and try again.");
      else if (!/popup-closed|cancelled-popup/.test(e.code)) say("Sign-in didn't work. Please try again.");
    }
  });
  $("a-out").addEventListener("click", () => U.signOut(auth));
  $("a-del").addEventListener("click", async () => {
    if (!confirm("Delete your account and all your progress on this sheet? This can't be undone.")) return;
    try {
      const user = auth.currentUser;
      await U.reauthenticateWithPopup(user, provider);
      if (stop) { stop(); stop = null; }
      await D.deleteDoc(D.doc(db, "users", user.uid));
      await U.deleteUser(user);
      setTimeout(() => say("Your account and data are deleted."), 300);
    } catch(e) { say("That didn't finish. Please try again."); }
  });
}
