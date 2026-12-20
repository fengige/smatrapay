// The resident's chats, shared by the Chat tab, its unread badge and the open conversation.
// Nothing is kept on the phone: the list is read again whenever the chat doorbell rings.
import { useSyncExternalStore } from "react";

import { listResidentChats, type ListResidentChatsOutput } from "./api.gen";
import { endSessionIfRefused } from "./session";
import { failureMessage } from "./use-api";

export type Chat = ListResidentChatsOutput["chats"][number];
type State = { chats: Chat[] | null; unread: number; error: string | null; loading: boolean; rings: number };

const empty: State = { chats: null, unread: 0, error: null, loading: false, rings: 0 };
let state = empty;
const listeners = new Set<() => void>();
let openChatId: string | null = null;
let onArrival: ((chat: Chat) => void) | null = null;
let running: Promise<void> | null = null;
let again = false;

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useChats(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/** The conversation on screen never alerts about itself. */
export function setOpenChat(id: string | null) { openChatId = id; }
/** Called for each chat that gained unread messages since the last read of the list. */
export function setArrivalHandler(handler: ((chat: Chat) => void) | null) { onArrival = handler; }

async function read() {
  try {
    const before = state.chats;
    const data = await listResidentChats();
    set({ chats: data.chats, unread: data.unreadTotal, error: null });
    if (!before) return;
    for (const chat of data.chats) {
      const was = before.find((c) => c.id === chat.id)?.unread ?? 0;
      if (chat.unread > was && !chat.muted && chat.id !== openChatId) onArrival?.(chat);
    }
  } catch (e) {
    if (!endSessionIfRefused(e)) set({ error: failureMessage(e, "load your chats") });
  }
}

/** Reads the list; a call made while one is running is answered by one more read after it. */
export function refreshChats(): Promise<void> {
  if (running) { again = true; return running; }
  set({ loading: true });
  running = (async () => {
    do { again = false; await read(); } while (again);
    running = null;
    set({ loading: false });
  })();
  return running;
}

/** The doorbell rang: open conversations reload and the list is read again. */
export function ringChats() {
  set({ rings: state.rings + 1 });
  return refreshChats();
}

export function resetChats() {
  state = empty;
  listeners.forEach((listener) => listener());
}
