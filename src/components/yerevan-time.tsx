"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

const now = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Yerevan",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

const YerevanTime = () => {
  const t = useTranslations("Contact");
  // Empty until mounted, so server and client markup match.
  const [time, setTime] = useState("");

  useEffect(() => {
    setTime(now());
    const timer = setInterval(() => setTime(now()), 10_000);
    return () => clearInterval(timer);
  }, []);

  return time ? <span className="tabular-nums">{t("time", { time })}</span> : null;
};

export default YerevanTime;
