"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch } from "../_lib/api";

type Category = {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
};

type ListResponse = { categories: Category[] };

type CreateResponse = {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
};

export default function AdminCategoriesPage() {
  const router = useRouter();
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const editingItem = useMemo(() => {
    if (!editingId) return null;
    return items.find((x) => (x._id ?? x.id) === editingId) ?? null;
  }, [editingId, items]);

  const [form, setForm] = useState({
    name: "",
    description: "",
    isActive: true,
    sortOrder: 0,
  });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load() {
    setLoading(true);
    setError(null);
    const res = await adminFetch<ListResponse>("/api/v1/admin/categories");
    if (!res.ok) {
      if (res.status === 401) router.replace("/admin/login");
      setError(res.error);
      setLoading(false);
      return;
    }
    setItems(res.data.categories);
    setLoading(false);
  }

  function startCreate() {
    setEditingId(null);
    setForm({ name: "", description: "", isActive: true, sortOrder: 0 });
  }

  function startEdit(cat: Category) {
    const id = (cat._id ?? cat.id) as string;
    setEditingId(id);
    setForm({
      name: cat.name ?? "",
      description: cat.description ?? "",
      isActive: !!cat.isActive,
      sortOrder: Number.isFinite(cat.sortOrder) ? cat.sortOrder : 0,
    });
  }

  async function save() {
    setError(null);

    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }

    if (!editingId) {
      const res = await adminFetch<CreateResponse>("/api/v1/admin/categories", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          description: form.description || undefined,
          isActive: form.isActive,
          sortOrder: Number(form.sortOrder),
        }),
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

    const res = await adminFetch<Category>(`/api/v1/admin/categories/${editingId}`, {
      method: "PUT",
      body: JSON.stringify({
        name: form.name,
        description: form.description || undefined,
        isActive: form.isActive,
        sortOrder: Number(form.sortOrder),
      }),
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
    if (!confirm("Delete this category?")) return;
    setError(null);

    const res = await adminFetch<{ ok: true }>(`/api/v1/admin/categories/${id}`, {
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
          Categories
        </h2>
        {loading ? <div>Loading...</div> : null}
        {error ? <div style={{ color: "#b00020" }}>{error}</div> : null}

        <div style={{ border: "1px solid #ddd", borderRadius: 10, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f5f5f5" }}>
                <th style={{ textAlign: "left", padding: 10 }}>Name</th>
                <th style={{ textAlign: "left", padding: 10 }}>Active</th>
                <th style={{ textAlign: "left", padding: 10 }}>Sort</th>
                <th style={{ textAlign: "left", padding: 10 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => {
                const id = (c._id ?? c.id) as string;
                return (
                  <tr key={id} style={{ borderTop: "1px solid #eee" }}>
                    <td style={{ padding: 10 }}>{c.name}</td>
                    <td style={{ padding: 10 }}>{c.isActive ? "Yes" : "No"}</td>
                    <td style={{ padding: 10 }}>{c.sortOrder ?? 0}</td>
                    <td style={{ padding: 10, display: "flex", gap: 8 }}>
                      <button
                        onClick={() => startEdit(c)}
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
            {editingId ? "Edit Category" : "New Category"}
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
            Editing: {editingItem.name}
          </div>
        ) : null}

        <div style={{ display: "grid", gap: 10 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span>Name</span>
            <input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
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

          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
            />
            Active
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Sort Order</span>
            <input
              value={String(form.sortOrder)}
              onChange={(e) => setForm((p) => ({ ...p, sortOrder: Number(e.target.value) }))}
              type="number"
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
            />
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
