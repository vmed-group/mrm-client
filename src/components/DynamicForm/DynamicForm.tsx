/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import {
  Modal,
  Drawer,
  Button,
  Form,
  Input,
  Space,
  message,
  ButtonProps,
} from "antd";
import { Rule } from "antd/es/form";

// --- TYPES ---
export type DisplayMode = "modal" | "drawer";

export interface FieldConfig<T> {
  name: keyof T;
  label: string;
  rules?: Rule[];
  component?: React.ReactNode;
  hidden?: boolean;
  disabled?: boolean;
  initialValue?: any;
}

interface SmartFormProps<T> {
  // 1. Cấu hình Trigger (Nút mở form)
  triggerLabel?: string; // Chữ trên nút (VD: "Thêm mới")
  triggerButtonProps?: ButtonProps; // Style nút (VD: type="primary", icon={<PlusOutlined />})

  // 2. Data & Logic
  title: string;
  fields: FieldConfig<T>[];
  initialValues?: Partial<T>; // Dữ liệu mặc định (dùng cho Edit)

  // Hàm xử lý API: Nhận values -> Trả về Promise -> Tự đóng form nếu thành công
  onSubmit: (values: T) => Promise<any>;

  // 3. Tùy chọn giao diện
  mode?: DisplayMode;
  width?: number | string;
  submitText?: string;

  // Callback sau khi đóng form (VD: reload table)
  onSuccess?: () => void;
}

export function DynamicForm<T extends object>({
  triggerLabel = "Open",
  triggerButtonProps,
  title,
  fields,
  initialValues,
  onSubmit,
  mode = "modal",
  width = 600,
  submitText = "Lưu lại",
  onSuccess,
}: SmartFormProps<T>) {
  // State tự quản lý
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  // Reset form mỗi khi mở lại
  useEffect(() => {
    if (open) {
      form.resetFields();
      if (initialValues) {
        form.setFieldsValue(initialValues);
      }
    }
  }, [open, initialValues, form]);

  // --- LOGIC "BẪY" SUBMIT ---
  const handleFinish = async (values: T) => {
    try {
      setLoading(true); // 1. Bật loading

      await onSubmit(values); // 2. Gọi hàm của cha (API)

      // 3. Nếu không lỗi -> Xử lý thành công
      message.success("Thao tác thành công!");
      setOpen(false); // Đóng form
      onSuccess?.(); // Gọi callback refresh data
    } catch (error) {
      console.error(error);
      // Có lỗi thì giữ nguyên form để user sửa
    } finally {
      setLoading(false); // 4. Tắt loading
    }
  };

  // Render Footer chung
  const renderFooter = () => (
    <div style={{ textAlign: "right", marginTop: 16 }}>
      <Space>
        <Button onClick={() => setOpen(false)} disabled={loading}>
          Hủy
        </Button>
        <Button type="primary" onClick={() => form.submit()} loading={loading}>
          {submitText}
        </Button>
      </Space>
    </div>
  );

  // Nội dung Form
  const formContent = (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      disabled={loading}
    >
      {fields.map((field) => (
        <Form.Item
          key={field.name as string}
          name={field.name as string}
          label={field.label}
          rules={field.rules}
          hidden={field.hidden}
          initialValue={field.initialValue}
        >
          {field.component || <Input disabled={field.disabled} />}
        </Form.Item>
      ))}
    </Form>
  );

  return (
    <>
      {/* 1. TRIGGER BUTTON (Tự hiển thị nút dựa trên props) */}
      <Button onClick={() => setOpen(true)} {...triggerButtonProps}>
        {triggerLabel}
      </Button>

      {/* 2. MODAL / DRAWER (Tự ẩn hiện dựa trên state nội bộ) */}
      {mode === "drawer" ? (
        <Drawer
          title={title}
          open={open}
          onClose={() => setOpen(false)}
          width={width}
          footer={renderFooter()}
          closable
        >
          {formContent}
        </Drawer>
      ) : (
        <Modal
          title={title}
          open={open}
          onCancel={() => setOpen(false)}
          width={width}
          footer={renderFooter()}
          closable
        >
          {formContent}
        </Modal>
      )}
    </>
  );
}
