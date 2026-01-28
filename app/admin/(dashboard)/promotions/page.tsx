"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch } from "../_lib/api";

type Promotion = {
  _id?: string;
  id?: string;
  title: string;
  description?: string;
  imageUrl?: string;
  startsAt?: string;
  endsAt?: string;
  isActive: boolean;
};

type ListResponse = { promotions: Promotion[] };

export default function AdminPromotionsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const editingItem = useMemo(() => {
    if (!editingId) return null;
    return items.find((x) => (x._id ?? x.id) === editingId) ?? null;
  }, [editingId, items]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    imageUrl: "",
    startsAt: "",
    endsAt: "",
    isActive: true,
  });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load() {
    setLoading(true);
    setError(null);

    const res = await adminFetch<ListResponse>("/api/v1/admin/promotions");
    if (!res.ok) {
      if (res.status === 401) router.replace("/admin/login");
      setError(res.error);
      setLoading(false);
      return;
    }

    setItems(res.data.promotions);
    setLoading(false);
  }

  function startCreate() {
    setEditingId(null);
    setForm({
      title: "",
      description: "",
      imageUrl: "",
      startsAt: "",
      endsAt: "",
      isActive: true,
    });
  }

  function startEdit(p: Promotion) {
    const id = (p._id ?? p.id) as string;
    setEditingId(id);

    setForm({
      title: p.title ?? "",
      description: p.description ?? "",
      imageUrl: p.imageUrl ?? "",
      startsAt: p.startsAt ? String(p.startsAt).slice(0, 19) : "",
      endsAt: p.endsAt ? String(p.endsAt).slice(0, 19) : "",
      isActive: !!p.isActive,
    });
  }

  async function save() {
    setError(null);

    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }

    const payload = {
      title: form.title,
      description: form.description || undefined,
      imageUrl: form.imageUrl || undefined,
      startsAt: form.startsAt || undefined,
      endsAt: form.endsAt || undefined,
      isActive: form.isActive,
    };

    if (!editingId) {
      const res = await adminFetch<{ id: string }>("/api/v1/admin/promotions", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        if (res.status === 401) router.replace("/admin/login");
        setError(res.error);
        return;
      }

      await load();
      startCreate();
      return;
    }

    const res = await adminFetch<Promotion>(`/api/v1/admin/promotions/${editingId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      if (res.status === 401) router.replace("/admin/login");
      setError(res.error);
      return;
    }

    await load();
    startCreate();
  }

  async function remove(id: string) {
    if (!confirm("Delete this promotion?")) return;
    setError(null);

    const res = await adminFetch<{ ok: true }>(`/api/v1/admin/promotions/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      if (res.status === 401) router.replace("/admin/login");
      setError(res.error);
      return;
    }

    await load();
    if (editingId === id) startCreate();
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 16 }}>
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>
          Promotions
        </h2>
        {loading ? <div>Loading...</div> : null}
        {error ? <div style={{ color: "#b00020" }}>{error}</div> : null}

        <div style={{ border: "1px solid #ddd", borderRadius: 10, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f5f5f5" }}>
                <th style={{ textAlign: "left", padding: 10 }}>Title</th>
                <th style={{ textAlign: "left", padding: 10 }}>Active</th>
                <th style={{ textAlign: "left", padding: 10 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => {
                const id = (p._id ?? p.id) as string;
                return (
                  <tr key={id} style={{ borderTop: "1px solid #eee" }}>
                    <td style={{ padding: 10 }}>{p.title}</td>
                    <td style={{ padding: 10 }}>{p.isActive ? "Yes" : "No"}</td>
                    <td style={{ padding: 10, display: "flex", gap: 8 }}>
                      <button
                        onClick={() => startEdit(p)}
                        style={{ padding: "6px 8px", border: "1px solid #111", borderRadius: 8, cursor: "pointer" }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => remove(id)}
                        style={{ padding: "6px 8px", border: "1px solid #b00020", color: "#b00020", borderRadius: 8, cursor: "pointer" }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: 10, padding: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>
            {editingId ? "Edit Promotion" : "New Promotion"}
          </h3>
          {editingId ? (
            <button
              onClick={startCreate}
              style={{ padding: "6px 8px", borderRadius: 8, border: "1px solid #111", cursor: "pointer" }}
            >
              New
            </button>
          ) : null}
        </div>

        {editingId && editingItem ? (
          <div style={{ fontSize: 12, color: "#555", marginBottom: 8 }}>
            Editing: {editingItem.title}
          </div>
        ) : null}

        <div style={{ display: "grid", gap: 10 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span>Title</span>
            <input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Description</span>
            <textarea
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              rows={3}
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Image URL</span>
            <input
              value={form.imageUrl}
              onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Starts At (ISO)</span>
            <input
              value={form.startsAt}
              onChange={(e) => setForm((p) => ({ ...p, startsAt: e.target.value }))}
              placeholder="2026-01-28T08:00:00Z"
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Ends At (ISO)</span>
            <input
              value={form.endsAt}
              onChange={(e) => setForm((p) => ({ ...p, endsAt: e.target.value }))}
              placeholder="2026-02-01T08:00:00Z"
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
            />
          </label>

          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
            />
            Active
          </label>

          <button
            onClick={save}
            style={{ padding: 10, borderRadius: 8, border: "1px solid #111", background: "#111", color: "#fff", cursor: "pointer" }}
          >
            {editingId ? "Update" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
