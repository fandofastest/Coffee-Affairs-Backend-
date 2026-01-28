"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [token] = useState<string | null>(() => getToken());

  useEffect(() => {
    if (!token) router.replace("/admin/login");
  }, [router, token]);

  function logout() {
    localStorage.removeItem("admin_token");
    router.replace("/admin/login");
  }

  function navLink(href: string, label: string) {
    const active = pathname === href;
    return (
      <Link
        href={href}
        style={{
          padding: "8px 10px",
          borderRadius: 8,
          textDecoration: "none",
          color: active ? "var(--background)" : "var(--foreground)",
          background: active ? "var(--foreground)" : "transparent",
          border: "1px solid var(--foreground)",
        }}
      >
        {label}
      </Link>
    );
  }

  if (!token) {
    return null;
  }

  return (
    <div style={{ maxWidth: 1100, margin: "24px auto", padding: 16 }}>
      <div
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
          padding: 12,
          borderRadius: 12,
          border: "1px solid rgba(127,127,127,0.35)",
          background: "rgba(127,127,127,0.08)",
        }}
      >
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ fontWeight: 800 }}>Coffee Affairs Admin</div>
          <div style={{ display: "flex", gap: 8 }}>
            {navLink("/admin/categories", "Categories")}
            {navLink("/admin/menu", "Menu")}
            {navLink("/admin/promotions", "Promotions")}
          </div>
        </div>

        <button
          onClick={logout}
          style={{
            padding: "8px 10px",
            borderRadius: 8,
            border: "1px solid var(--foreground)",
            background: "transparent",
            color: "var(--foreground)",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      <div>{children}</div>
    </div>
  );
}
