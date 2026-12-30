// UsernameModal.tsx
import React, { useState } from "react";

type Props = {
  isOpen: boolean;
  initialValue?: string;
  onCancel: () => void;
  onSubmit: (username: string) => void;
  title?: string;
  placeholder?: string;
};

const UsernameModal: React.FC<Props> = ({ isOpen, initialValue = "", onCancel, onSubmit, title = "Enter username", placeholder = "username" }) => {
  const [value, setValue] = useState(initialValue);

  React.useEffect(() => {
    if (isOpen) setValue(initialValue);
  }, [isOpen, initialValue]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />

      <div className="relative z-10 w-full max-w-md rounded-lg bg-white p-6 shadow-lg dark:bg-[#1f1b2e]">
        <h3 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-md border px-3 py-2 text-black outline-none dark:bg-[#2a2540] dark:text-white"
        />
        <div className="mt-4 flex justify-end gap-3">
          <button className="rounded-md px-4 py-2" onClick={onCancel}>انصراف</button>
          <button
            className="rounded-md bg-primary px-4 py-2 text-white"
            onClick={() => onSubmit(value.trim())}
            disabled={!value.trim()}
          >
            تایید
          </button>
        </div>
      </div>
    </div>
  );
};

export default UsernameModal;
