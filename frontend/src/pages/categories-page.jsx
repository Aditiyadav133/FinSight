"use client";

import {
  Briefcase,
  Car,
  GraduationCap,
  HeartPulse,
  Laptop,
  Lock,
  Pencil,
  Plus,
  ShoppingBag,
  Tags,
  Trash2,
  Utensils,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { http } from "../lib/api";
import { useApiData } from "../hooks/use-api-data";
import { useToast } from "../state/toast-context";
import {
  ConfirmDialog,
  ErrorState,
  Field,
  LoadingState,
  Modal,
  PageHeader,
  SubmitButton,
} from "../components/ui";

const iconOptions = {
  briefcase: Briefcase,
  laptop: Laptop,
  utensils: Utensils,
  car: Car,
  "shopping-bag": ShoppingBag,
  zap: Zap,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  tags: Tags,
};

function CategoryForm({ category, onSaved, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState({
    name: category?.name || "",
    type: category?.type || "EXPENSE",
    icon: category?.icon || "tags",
    color: category?.color || "#16A34A",
  });
  const update = (event) =>
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      onSaved(
        category
          ? await http.put(`/categories/${category.id}`, values)
          : await http.post("/categories", values),
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="modal-form" onSubmit={submit}>
      <Field
        label="Category name"
        name="name"
        value={values.name}
        onChange={update}
        placeholder="e.g. Subscriptions"
        required
      />
      <div className="form-grid two">
        <Field label="Type">
          <select name="type" value={values.type} onChange={update}>
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
        </Field>
        <Field label="Icon">
          <select name="icon" value={values.icon} onChange={update}>
            {Object.keys(iconOptions).map((icon) => (
              <option value={icon} key={icon}>
                {icon.replace("-", " ")}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Color">
        <div className="color-field">
          <input
            type="color"
            name="color"
            value={values.color}
            onChange={update}
          />
          <input name="color" value={values.color} onChange={update} />
        </div>
      </Field>
      {error && <p className="form-alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          Cancel
        </button>
        <SubmitButton busy={busy}>
          {category ? "Save changes" : "Create category"}
        </SubmitButton>
      </div>
    </form>
  );
}

export default function CategoriesPage() {
  const categories = useApiData("/categories", [], { initialValue: [] });
  const { notify } = useToast();
  const [form, setForm] = useState(null);
  const [deactivate, setDeactivate] = useState(null);

  const finish = (message) => {
    notify(message);
    setForm(null);
    categories.reload();
  };

  const remove = async () => {
    try {
      await http.delete(`/categories/${deactivate.id}`);
      notify("Custom category deactivated.");
      setDeactivate(null);
      categories.reload();
    } catch (error) {
      notify(error.message, "error");
    }
  };

  const grouped = {
    EXPENSE: (categories.data || []).filter((item) => item.type === "EXPENSE"),
    INCOME: (categories.data || []).filter((item) => item.type === "INCOME"),
  };

  return (
    <section>
      <PageHeader
        eyebrow="Classification"
        title="Categories"
        description="System categories are shared defaults. Your custom categories remain private."
        actions={
          <button className="button primary" onClick={() => setForm({})}>
            <Plus size={17} /> New category
          </button>
        }
      />

      {categories.loading ? (
        <LoadingState cards={4} />
      ) : categories.error ? (
        <ErrorState message={categories.error} onRetry={categories.reload} />
      ) : (
        <div className="category-sections">
          {Object.entries(grouped).map(([type, items]) => (
            <article className="content-card" key={type}>
              <div className="card-heading inline">
                <div>
                  <span className="eyebrow">{type}</span>
                  <h2>{type === "EXPENSE" ? "Expense categories" : "Income categories"}</h2>
                </div>
                <span className="count-pill">{items.length}</span>
              </div>
              <div className="category-list">
                {items.map((category) => {
                  const Icon = iconOptions[category.icon] || Tags;
                  return (
                    <div key={category.id}>
                      <span
                        className="category-icon"
                        style={{
                          color: category.color,
                          background: `${category.color}16`,
                        }}
                      >
                        <Icon size={19} />
                      </span>
                      <div>
                        <strong>{category.name}</strong>
                        <small>
                          {category.systemCategory ? (
                            <>
                              <Lock size={11} /> System category
                            </>
                          ) : (
                            "Custom category"
                          )}
                        </small>
                      </div>
                      {!category.systemCategory && (
                        <span className="category-actions">
                          <button
                            onClick={() => setForm(category)}
                            aria-label={`Edit ${category.name}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => setDeactivate(category)}
                            aria-label={`Deactivate ${category.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}

      {form && (
        <Modal
          title={form.id ? "Edit category" : "Create a category"}
          subtitle="The transaction type must match the category type."
          onClose={() => setForm(null)}
        >
          <CategoryForm
            category={form.id ? form : null}
            onCancel={() => setForm(null)}
            onSaved={() =>
              finish(form.id ? "Category updated." : "Category created.")
            }
          />
        </Modal>
      )}

      {deactivate && (
        <ConfirmDialog
          title="Deactivate category?"
          message={`“${deactivate.name}” will no longer be available for new transactions. Historical records are preserved.`}
          confirmLabel="Deactivate"
          onClose={() => setDeactivate(null)}
          onConfirm={remove}
        />
      )}
    </section>
  );
}
