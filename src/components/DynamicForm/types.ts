import { Rule } from "antd/es/form";
import React from "react";

export type DisplayMode = "modal" | "drawer";

// T là Model (Create hoặc Update)
export interface FieldConfig<T> {
  name: keyof T; // Bắt buộc là key của T -> Type Safe
  label: string;
  rules?: Rule[]; // Validation rules của Antd
  component?: React.ReactNode; // Input, Select, DatePicker...
  hidden?: boolean; // Ẩn field (ví dụ ID)
  disabled?: boolean; // Disable field (ví dụ Mã code không sửa)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialValue?: any; // Giá trị mặc định
}
