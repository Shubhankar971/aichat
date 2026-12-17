
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";

import { api, assetUrl } from "../api";
import { mergeMessages, formatLastSeen } from "../utils";
import EmojiPicker from "./EmojiPicker";

export default function ChatView({
  chat,
  me,
  socket,
  presence,
  onProfile
}) {
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [text, setText] = useState("");
  const [picker, setPicker] = useState(false);
  const [newCount, setNewCount] = useState(0);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const loadingRef = useRef(false);
  const atBottomRef = useRef(true);
  const initialRef = useRef(true);

  const other = chat.members.find(
    user => user._id !== me._id
  );

  const status = presence[other?._id] || {
    online: false,
    lastSeenAt: other?.lastSeenAt
  };

  const scrollBottom = useCallback((behavior = "auto") => {
    const el = scrollRef.current;

    if (el) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior
      });
    }

    atBottomRef.current = true;
    setNewCount(0);
  }, []);

  // A1: Load older messages
  const loadOlder = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;

    const el = scrollRef.current;

    if (!el || !messages.length) return;

    loadingRef.current = true;
    setLoadingOlder(true);

    const previousHeight = el.scrollHeight;
    const previousTop = el.scrollTop;

    try {
      const { data } = await api.get(
        `/messages/${chat._id}`,
        {
          params: {
            before: messages[0].createdAt,
            limit: 50
          }
        }
      );

      setMessages(prev =>
        mergeMessages(data.messages, prev)
      );

      setHasMore(data.hasMore);

      requestAnimationFrame(() => {
        const container = scrollRef.current;

        if (container) {
          container.scrollTop =
            container.scrollHeight -
            previousHeight +
            previousTop;
        }
      });
    } catch (error) {
      console.error(error);
    } finally {
      loadingRef.current = false;
      setLoadingOlder(false);
    }
  }, [chat._id, hasMore, messages]);

  // Initial latest page
  useEffect(() => {
    let cancelled = false;

    setMessages([]);
    setHasMore(true);
    setNewCount(0);
    initialRef.current = true;

    async function loadInitial() {
      try {
        const { data } = await api.get(
          `/messages/${chat._id}`,
          { params: { limit: 50 } }
        );

        if (!cancelled) {
          setMessages(data.messages);
          setHasMore(data.hasMore);
        }
      } catch (error) {
        console.error(error);
      }
    }

    loadInitial();
    socket.emit("chat:join", chat._id);

    return () => {
      cancelled = true;
    };
  }, [chat._id, socket]);

  useLayoutEffect(() => {
    if (initialRef.current && messages.length) {
      scrollBottom();
      initialRef.current = false;
    }
  }, [messages, scrollBottom]);

  // Real-time incoming messages
  useEffect(() => {
    function receive(message) {
      if (message.chatId !== chat._id) return;

      setMessages(prev =>
        mergeMessages(prev, [message])
      );

      const ownMessage =
        message.sender._id === me._id;

      if (!ownMessage && !atBottomRef.current) {
        setNewCount(count => count + 1);
      }

      if (ownMessage || atBottomRef.current) {
        requestAnimationFrame(() =>
          scrollBottom("smooth")
        );
      }
    }

    socket.on("message:new", receive);

    return () => {
      socket.off("message:new", receive);
    };
  }, [socket, chat._id, me._id, scrollBottom]);

  // A1 + A2 scroll detection
  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;

    const bottom =
      el.scrollHeight -
      el.scrollTop -
      el.clientHeight < 80;

    atBottomRef.current = bottom;

    if (bottom) setNewCount(0);

    if (
      el.scrollTop < 80 &&
      hasMore &&
      !loadingRef.current
    ) {
      loadOlder();
    }
  }

  // A3: Insert emoji at cursor
  function insertEmoji(emoji) {
    const input = inputRef.current;

    const start = input?.selectionStart ?? text.length;
    const end = input?.selectionEnd ?? text.length;

    const next =
      text.slice(0, start) +
      emoji +
      text.slice(end);

    setText(next);
    setPicker(false);

    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(
        start + emoji.length,
        start + emoji.length
      );
    });
  }

  async function sendMessage(event) {
    event?.preventDefault();

    const value = text.trim();

    if (!value) return;

    setText("");

    try {
      await api.post(
        `/messages/${chat._id}`,
        { text: value }
      );
    } catch (error) {
      setText(value);
      console.error(error);
    }
  }

  return (
    <section className="chat-panel">

      {/* A4: Last seen */}
      <header className="chat-header">
        <div className="person">
          <img
            src={
              assetUrl(other?.avatarUrl) ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(other?.name || "User")}`
            }
            alt=""
          />

          <div>
            <strong>{other?.name}</strong>

            <small>
              {status.online
                ? "online"
                : formatLastSeen(
                    status.lastSeenAt || other?.lastSeenAt
                  )}
            </small>
          </div>
        </div>

        <button onClick={onProfile}>⚙</button>
      </header>

      {/* A1: Infinite message list */}
      <div
        className="messages"
        ref={scrollRef}
        onScroll={handleScroll}
      >
        {loadingOlder && (
          <div className="loading-older">
            <span className="spinner" />
            Loading older messages...
          </div>
        )}

        {messages.map(message => (
          <div
            key={message._id}
            className={
              message.sender._id === me._id
                ? "message-row mine"
                : "message-row"
            }
          >
            <div className="bubble">
              <div>{message.text}</div>

              <time>
                {new Date(
                  message.createdAt
                ).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </time>
            </div>
          </div>
        ))}
      </div>

      {/* A2: New message counter */}
      {newCount > 0 && (
        <button
          className="new-messages"
          onClick={() => scrollBottom("smooth")}
        >
          ↓ {newCount} new messages
        </button>
      )}

      {/* A3: Emoji picker + composer */}
      <form
        className="composer"
        onSubmit={sendMessage}
      >
        <div className="emoji-anchor">
          <button
            type="button"
            onClick={() => setPicker(v => !v)}
            aria-label="Open emoji picker"
          >
            ☺
          </button>

          {picker && (
            <EmojiPicker
              onSelect={insertEmoji}
              onClose={() => setPicker(false)}
            />
          )}
        </div>

        <input
          ref={inputRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => {
            if (
              e.key === "Enter" &&
              !e.shiftKey
            ) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Write a message..."
        />

        <button
          type="submit"
          disabled={!text.trim()}
        >
          Send
        </button>
      </form>
    </section>
  );
}
