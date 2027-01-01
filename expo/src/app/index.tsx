import { useEffect, useState } from "react";
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { claimGuestSession, guest } from "@/lib/guest";
import type { Actor, Draft } from "@/lib/types";

// Send the guest token only while signed out.
async function authHeaders(user: string | null): Promise<Record<string, string>> {
  if (user) return { Authorization: `Demo ${user}` };
  return { Authorization: "Bearer " + (await guest.getAccessToken()) };
}

export default function HomeScreen() {
  const [user, setUser] = useState<string | null>(null);
  const [actor, setActor] = useState<Actor>();
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [title, setTitle] = useState("");
  const [handle, setHandle] = useState("alice");
  const [status, setStatus] = useState("Starting a session…");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  async function run(action: () => Promise<void>) {
    Keyboard.dismiss();
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  // Hide the previous owner's drafts, even if loading the next ones fails.
  function switchTo(nextUser: string | null, note = "") {
    setUser(nextUser);
    setActor(undefined);
    setDrafts([]);
    setStatus((nextUser ? `Signed in as ${nextUser}` : "Browsing as a guest") + note);
  }

  async function refresh(nextUser: string | null) {
    const response = await fetch("/api/drafts", { headers: await authHeaders(nextUser) });
    if (!response.ok) throw new Error(`Could not load drafts (${response.status})`);
    const data = (await response.json()) as { actor: Actor; drafts: Draft[] };
    setActor(data.actor);
    setDrafts(data.drafts);
  }

  useEffect(() => {
    void run(async () => {
      await refresh(null);
      setStatus("Browsing as a guest");
    });
  }, []);

  const save = () =>
    run(async () => {
      const response = await fetch("/api/drafts", {
        method: "POST",
        headers: { ...(await authHeaders(user)), "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!response.ok) throw new Error("Could not save the draft");
      setTitle((current) => (current === title ? "" : current));
      await refresh(user);
    });

  const signIn = () =>
    run(async () => {
      const name = handle.trim();
      if (!/^[a-zA-Z0-9_-]{2,64}$/.test(name)) {
        throw new Error("Enter a name with 2-64 letters, digits, _ or -");
      }
      const claim = await claimGuestSession(await authHeaders(name));
      switchTo(name, claim ? ` (guest ${claim.outcome})` : "");
      await refresh(name);
    });

  const signOut = () =>
    run(async () => {
      // The client stops after a claim, so start a new guest. Keep one that wasn't claimed.
      if (guest.isClaimed()) await guest.reset();
      switchTo(null);
      await refresh(null);
    });

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled"
    >
      <Text>Save a draft as a guest, then sign in and keep it.</Text>
      <View style={styles.card}>
        <Text role="status">{status}</Text>
        <Text selectable>{actor ? `Owner: ${actor.principalId} (${actor.kind})` : "Owner: …"}</Text>
        {error ? (
          <Text role="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
      </View>

      <TextInput
        accessibilityLabel="Draft title"
        placeholder="Write a draft"
        value={title}
        onChangeText={setTitle}
        style={styles.input}
      />
      <Button label="Save draft" onPress={save} disabled={busy || !title.trim()} />

      <View style={styles.card}>
        <Text role="heading" style={styles.heading}>
          Drafts
        </Text>
        {drafts.length ? (
          drafts.map((draft) => <Text key={draft.id}>{draft.title}</Text>)
        ) : (
          <Text>No drafts yet.</Text>
        )}
      </View>

      {user ? (
        <Button label="Sign out" onPress={signOut} disabled={busy} />
      ) : (
        <>
          <TextInput
            accessibilityLabel="Demo name"
            autoCapitalize="none"
            autoCorrect={false}
            value={handle}
            onChangeText={setHandle}
            style={styles.input}
          />
          <Button label="Sign in and keep drafts" onPress={signIn} disabled={busy} />
        </>
      )}
    </ScrollView>
  );
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

function Button({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, disabled && styles.disabled]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { gap: 16, padding: 20, width: "100%", maxWidth: 680, marginHorizontal: "auto" },
  card: { gap: 8, padding: 16, borderWidth: 1, borderColor: "#d1d5db", borderRadius: 12 },
  heading: { fontSize: 18, fontWeight: "600" },
  input: { padding: 12, fontSize: 16, borderWidth: 1, borderColor: "#6b7280", borderRadius: 8 },
  button: { padding: 14, borderRadius: 8, backgroundColor: "#111827" },
  disabled: { opacity: 0.5 },
  buttonText: { color: "#ffffff", fontSize: 16, textAlign: "center" },
  error: { color: "#b91c1c" },
});
