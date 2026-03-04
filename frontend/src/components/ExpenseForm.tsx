/**
 * Form component for adding/editing expenses
 */

import React, { useEffect, useState } from "react";
import { ExpenseFormData } from "../types";
import { TextField, SelectBox, Button, Modal } from "../vibes";
import { useExpenseForm } from "../hooks/useExpenseForm";
import { useCategoryForm } from "../hooks/useCategoryForm";
import { createCategory, fetchCategories } from "../services/api";
import { getCategoryEmoji } from "../constants/categoryEmojis";
import { useCategories } from "../hooks/useCategories";

interface ExpenseFormProps {
  initialData?: Partial<ExpenseFormData>;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

export function ExpenseForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = "Add Expense",
}: ExpenseFormProps) {

  const { formData, errors, isSubmitting, handleChange, handleSubmit } =
    useExpenseForm({
      initialData,
      onSubmit,
    });
  const { refreshCategories } = useCategories();
  const {
    formData: categoryFormData,
    errors: categoryErrors,
    isSubmitting: isCategorySubmitting,
    handleChange: handleCategoryChange,
    handleSubmit: handleSubmitCategoryForm,
  } = useCategoryForm({
    
    
    onSubmit: async (data) => {
      await createCategory(data);
      // Refresh categories so the new one appears in the dropdown
      try {
        const categories = await fetchCategories();
        setCategoryOptions(
          categories.map((c) => ({
            value: c.name,
            label: `${getCategoryEmoji(c.name)} ${c.name}`,
          })),
        );
      } catch (error) {
        console.error("Failed to reload categories after create", error);
      }
      setIsModalOpen(false);
    },
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState<
    Array<{ value: string; label: string }>
  >([]);

  const formStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: "flex",
    gap: "0.5rem",
    marginTop: "0.5rem",
  };
  const errorStyle: React.CSSProperties = {
    color: "red",
    fontSize: "0.875rem",
  };

  const mapCategoriesToOptions = (
    categories: Array<{ id?: number; name: string }>,
  ) =>
    categories.map((c) => ({
      value: c.name,
      label: `${getCategoryEmoji(c.name)} ${c.name}`,
    }));

    const categories = JSON.parse(sessionStorage.getItem("categories") || "[]");
 
  useEffect(() => {
    if (categories.length > 0) {
      setCategoryOptions(mapCategoriesToOptions(categories as Array<{ id?: number; name: string }>));
    } else {
      refreshCategories();
    }
  }, []);

  return (
    <>
  <form onSubmit={handleSubmit} style={formStyle}>
      <TextField
        label="Amount"
        type="number"
        step="0.01"
        placeholder="0.00"
        value={formData.amount}
        onChange={(e) => handleChange("amount", e.target.value)}
        error={errors.amount}
        fullWidth
        required
      />

      <TextField
        label="Description"
        type="text"
        placeholder="Enter description"
        value={formData.description}
        onChange={(e) => handleChange("description", e.target.value)}
        error={errors.description}
        fullWidth
        required
      />

      <SelectBox
        label="Category"
        options={ categoryOptions}
        value={ formData.category}
        onChange={(e) => handleChange("category", e.target.value)}
        error={errors.category}
        children={
          <Button
            type="button"
            onClick={() => setIsModalOpen(true)}
          >
            +
          </Button>
        }
        fullWidth
        required
      />

<TextField
  label="Date"
  type="date"
  value={formData.date}
  onChange={(e) => handleChange("date", e.target.value)}
  error={errors.date}
  fullWidth
  required
  // Add props to the input element for date picker maximum date = today
  inputProps={{
    max: new Date().toISOString().split("T")[0]
  }}

/>

      <div style={buttonGroupStyle}>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          fullWidth
        >
          {isSubmitting ? "Submitting..." : submitLabel}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>


<Modal
  isOpen={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  title="Add New Category"
>
  <form onSubmit={handleSubmitCategoryForm} style={formStyle}>
    <TextField
      label="Category Name"
      type="text"
      placeholder="Enter category name"
      value={categoryFormData.name}
      onChange={(e) => handleCategoryChange("name", e.target.value)}
      error={categoryErrors.name}
      fullWidth
    />
    <div style={buttonGroupStyle}>
      <Button
        type="submit"
        variant="primary"
        fullWidth
        disabled={isCategorySubmitting}
      >
        {isCategorySubmitting ? "Adding..." : "Add Category"}
      </Button>
      <Button
        type="button"
        variant="secondary"
        onClick={() => setIsModalOpen(false)}
      >
        Cancel
      </Button>
    </div>
  </form>
</Modal>
  </>
  );
}
