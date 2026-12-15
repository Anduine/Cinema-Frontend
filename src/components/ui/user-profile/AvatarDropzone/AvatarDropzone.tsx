"use client";

import { useRef, useState } from "react";
import styles from "./AvatarDropzone.module.css";

const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface Props {
  src?: string;
  username: string;
  disabled?: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onFileSelect: (file: File) => void;
  onError: (message: string) => void;
}

export function AvatarDropzone({ src, username, disabled = false, inputRef, onFileSelect, onError }: Props) {
  const innerRef = useRef<HTMLInputElement>(null);
  const fileInputRef = inputRef ?? innerRef;
  const [isDragging, setIsDragging] = useState(false);

  const selectFile = (file?: File) => {
    if (!file || disabled) return;

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      onError("Підтримуються лише JPG, PNG або WebP");
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      onError("Файл занадто великий. Максимум — 5 МБ");
      return;
    }

    onFileSelect(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // щоб той самий файл можна було обрати повторно
    selectFile(file);
  };

  // preventDefault потрібен і в disabled-стані, інакше браузер відкриє кинутий файл
  const handleDragOver = (e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = disabled ? "none" : "copy";
    setIsDragging(!disabled);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Перехід між дочірніми елементами не вважаємо виходом із зони
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    selectFile(e.dataTransfer.files[0]);
  };

  return (
    <>
      <button
        type="button"
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ""}`}
        aria-label="Змінити фото профілю"
        aria-disabled={disabled}
        onClick={() => !disabled && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {src ? (
          <img src={src} alt="Аватар" className={styles.image} draggable={false} />
        ) : (
          <span className={styles.placeholder}>{(username[0] || "U").toUpperCase()}</span>
        )}
        <span className={styles.overlay}>{isDragging ? "Відпустіть" : "Змінити"}</span>
      </button>
      <input ref={fileInputRef} type="file" accept={ALLOWED_AVATAR_TYPES.join(",")} onChange={handleFileChange} hidden />
    </>
  );
}
