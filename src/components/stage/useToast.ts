"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useToast(ms = 2000) {
  const [msg, setMsg] = useState("");
  const [on, setOn] = useState(false);
  const [good, setGood] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = useCallback(
    (text: string, ok = false) => {
      setMsg(text);
      setGood(ok);
      setOn(true);
      clearTimeout(t.current);
      t.current = setTimeout(() => setOn(false), ms);
    },
    [ms],
  );
  useEffect(() => () => clearTimeout(t.current), []);
  return { msg, on, good, show };
}
