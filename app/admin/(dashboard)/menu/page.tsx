"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch } from "../_lib/api";

type Category = { _id?: string; id?: string; name: string };

type MenuItem = {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  categoryId: unknown;
  imageUrl?: string;
  isAvailable: boolean;
};

type MenuListResponse = { menu: MenuItem[] };

type CategoryListResponse = { categories: Category[] };

export default function AdminMenuPage() {
  const router = useRouter();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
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
    price: 0,
    currency: "THB",
    categoryId: "",
    imageUrl: "",
    isAvailable: true,
  });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load() {
    setLoading(true);
    setError(null);

    const [menuRes, catRes] = await Promise.all([
      adminFetch<MenuListResponse>("/api/v1/admin/menu"),
      adminFetch<CategoryListResponse>("/api/v1/admin/categories"),
    ]);

    if (!menuRes.ok) {
      if (menuRes.status === 401) router.replace("/admin/login");
      setError(menuRes.error);
      setLoading(false);
      return;
    }

    if (!catRes.ok) {
      if (catRes.status === 401) router.replace("/admin/login");
      setError(catRes.error);
      setLoading(false);
      return;
    }

    setItems(menuRes.data.menu);
    setCategories(catRes.data.categories);

    if (!form.categoryId && catRes.data.categories.length) {
      const firstId = (catRes.data.categories[0]._id ?? catRes.data.categories[0].id) as string;
      setForm((p) => ({ ...p, categoryId: firstId }));
    }

    setLoading(false);
  }

  function startCreate() {
    setEditingId(null);
    const firstId = categories.length ? ((categories[0]._id ?? categories[0].id) as string) : "";
    setForm({
      name: "",
      description: "",
      price: 0,
      currency: "THB",
      categoryId: firstId,
      imageUrl: "",
      isAvailable: true,
    });
  }

  function startEdit(item: MenuItem) {
    const id = (item._id ?? item.id) as string;
    setEditingId(id);

    const catId =
      typeof item.categoryId === "string"
        ? item.categoryId
        : typeof item.categoryId === "object" &&
            item.categoryId !== null &&
            "_id" in item.categoryId
          ? String((item.categoryId as Record<string, unknown>)._id)
          : String(item.categoryId);

    setForm({
      name: item.name ?? "",
      description: item.description ?? "",
      price: Number(item.price ?? 0),
      currency: item.currency ?? "THB",
      categoryId: catId,
      imageUrl: item.imageUrl ?? "",
      isAvailable: !!item.isAvailable,
    });
  }

  async function save() {
    setError(null);

    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }

    if (!form.categoryId) {
      setError("Category is required");
      return;
    }

    const payload = {
      name: form.name,
      description: form.description || undefined,
      price: Number(form.price),
      currency: form.currency || "THB",
      categoryId: form.categoryId,
      imageUrl: form.imageUrl || undefined,
      isAvailable: form.isAvailable,
    };

    if (!editingId) {
      const res = await adminFetch<{ id: string }>("/api/v1/admin/menu", {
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

    const res = await adminFetch<MenuItem>(`/api/v1/admin/menu/${editingId}`, {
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
    if (!confirm("Delete this menu item?")) return;
    setError(null);

    const res = await adminFetch<{ ok: true }>(`/api/v1/admin/menu/${id}`, {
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
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Menu</h2>
        {loading ? <div>Loading...</div> : null}
        {error ? <div style={{ color: "#b00020" }}>{error}</div> : null}

        <div style={{ border: "1px solid #ddd", borderRadius: 10, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f5f5f5" }}>
                <th style={{ textAlign: "left", padding: 10 }}>Name</th>
                <th style={{ textAlign: "left", padding: 10 }}>Price</th>
                <th style={{ textAlign: "left", padding: 10 }}>Available</th>
                <th style={{ textAlign: "left", padding: 10 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((m) => {
                const id = (m._id ?? m.id) as string;
                return (
                  <tr key={id} style={{ borderTop: "1px solid #eee" }}>
                    <td style={{ padding: 10 }}>{m.name}</td>
                    <td style={{ padding: 10 }}>
                      {Number(m.price ?? 0)} {m.currency ?? "THB"}
                    </td>
                    <td style={{ padding: 10 }}>{m.isAvailable ? "Yes" : "No"}</td>
                    <td style={{ padding: 10, display: "flex", gap: 8 }}>
                      <button
                        onClick={() => startEdit(m)}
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
            {editingId ? "Edit Menu Item" : "New Menu Item"}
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

          <label style={{ display: "grid", gap: 6 }}>
            <span>Price</span>
            <input
              value={String(form.price)}
              onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))}
              type="number"
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Currency</span>
            <input
              value={form.currency}
              onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Category</span>
            <select
              value={form.categoryId}
              onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
            >
              {categories.map((c) => {
                const id = (c._id ?? c.id) as string;
                return (
                  <option key={id} value={id}>
                    {c.name}
                  </option>
                );
              })}
            </select>
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Image URL</span>
            <input
              value={form.imageUrl}
              onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
            />
          </label>

          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))}
            />
            Available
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
