import { useState } from "react";
import { CategoryFormData } from "../types";

interface UseCategoryFormProps {
    onSubmit: (data: CategoryFormData) => Promise<void>;

}



export function useCategoryForm({ onSubmit }: UseCategoryFormProps) {
  const [formData, setFormData] = useState<CategoryFormData>({
    name: "",
  });

  const [errors, setErrors] = useState<Partial<CategoryFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

 const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      setFormData({
        name: "",
      });
      setErrors({});
    } catch (error) {
      console.error("Form submission error:", error);
      setErrors({ name: "Failed to add Duplicate category" });
    } finally {
      setIsSubmitting(false);
    }
  };
  const validateForm = (): boolean => {
    const newErrors: Partial<CategoryFormData> = {};
    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof CategoryFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return {
    formData,
    errors,
    isSubmitting,
    handleSubmit,
    handleChange,
    validateForm,
  };

}