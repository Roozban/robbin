"use client";

import { Bell } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { markNoticesRead, useNotices } from "@/lib/notices";
import { useLanguage } from "@/lib/i18n";
import { formatNumber } from "@/lib/format";

export function NoticeBell() {
  const { t, lang } = useLanguage();
  const notices = useNotices();
  const unread = notices.filter((notice) => !notice.read).length;
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8"
        aria-label={t.nav.notifications}
        aria-expanded={open}
        onClick={() => {
          setOpen((value) => !value);
          if (!open) markNoticesRead();
        }}
      >
        <Bell />
        {unread > 0 ? (
          <span className="bg-primary text-primary-foreground absolute end-1 top-1 min-w-4 rounded-full px-1 text-[10px] leading-4">
            {formatNumber(unread, lang)}
          </span>
        ) : null}
      </Button>
      {open ? (
        <ul className="border-border bg-popover absolute end-0 z-50 mt-1 w-64 rounded-xl border p-2 shadow-md">
          {notices.map((notice) => (
            <li key={notice.id} className="px-2 py-1.5 text-sm">{notice.text[lang]}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
