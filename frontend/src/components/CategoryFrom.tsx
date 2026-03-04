import React, { useState } from "react";
import { CategoryFormData } from "../types";
import { createCategory, deleteCategory } from "../services/api";
import { TextField, Button } from "../vibes";
import { EXPENSE_CATEGORIES, ExpenseCategory } from "../constants/categories";
import { getCategoryEmoji } from "../constants/categoryEmojis";
import { useCategories } from "../hooks/useCategories";

export const CategoryForm: React.FC = () => {
  const {
    categories,
    error: categoriesError,
    refreshCategories,
  } = useCategories();
  const [formData, setFormData] = useState<CategoryFormData>({ name: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errorToShow = error ?? categoriesError;
const [isLoading, setIsLoading] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setIsSubmitting(true);
    setError(null);
    try {
      await createCategory(formData);
      setFormData({ name: "" });
      await refreshCategories();
    } catch (err: any) {
      console.error("Failed to create category", err);
      setError(err?.message || "Failed to create category Duplicate category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (value: string) => {
    setFormData({ name: value });
  };

  const handleDelete = async (id: number) => {
    setIsLoading(true);
    try {
      await deleteCategory(id);
      await refreshCategories();
      setIsLoading(false);
    } catch (err) {
      console.error("Failed to delete category", err);
    } finally {
      setIsLoading(false);
    }
  };

  const containerStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "1rem",
  };

  const thTdStyle: React.CSSProperties = {
    borderBottom: "1px solid #e0e0e0",
    padding: "0.5rem 0.75rem",
    textAlign: "left",
  };

 

  const errorStyle: React.CSSProperties = {
    color: "red",
    fontSize: "0.875rem",
  };

  return (
    <div style={containerStyle}>

      <form onSubmit={handleSubmit}>
        <TextField
          label="New Category"
          type="text"
          placeholder="Enter category name"
          value={formData.name}
          onChange={(e) => handleChange(e.target.value)}
          fullWidth
        />
        {errorToShow && <div style={errorStyle}>{errorToShow}</div>}
        <div style={{ marginTop: "0.75rem" }}>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? "Adding..." : "Add Category"}
          </Button>
        </div>
      </form>

      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thTdStyle}>Name</th>
            <th style={thTdStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => (
            <tr key={category.id}>
              <td style={thTdStyle}> {getCategoryEmoji(category.name)} {category.name}</td>
              <td style={thTdStyle}>
                {EXPENSE_CATEGORIES.includes(
                  category.name as ExpenseCategory,
                ) ? (
                  <button style={thTdStyle} disabled>
                    Default
                  </button>
                ) : (
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => handleDelete(category.id)}
                    disabled={ isLoading}
                  >
                    {isLoading ? "Deleting..." : "Delete"}
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

