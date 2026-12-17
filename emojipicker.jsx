
import { useEffect, useRef, useState } from "react";

const categories = {
  Smileys: ["😀", "😂", "😊", "😍", "🥹", "😎", "🤔", "😭", "🙏", "👍", "❤️"],
  Gestures: ["👋", "👏", "🤝", "💪", "✌️", "👌", "🔥", "🎉", "💯"],
  Objects: ["💻", "📱", "🚀", "💡", "📚", "☕", "🎯", "✅"]
};

export default function EmojiPicker({ onSelect, onClose }) {
  const ref = useRef(null);
  const [category, setCategory] = useState("Smileys");

  useEffect(() => {
    const outside = event => {
      if (!ref.current?.contains(event.target)) onClose();
    };

    const keyboard = event => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", keyboard);

    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", keyboard);
    };
  }, [onClose]);

  return (
    <div className="emoji-picker" ref={ref}>
      <div className="emoji-tabs">
        {Object.keys(categories).map(item => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="emoji-grid">
        {categories[category].map(emoji => (
          <button
            type="button"
            key={emoji}
            onClick={() => onSelect(emoji)}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
