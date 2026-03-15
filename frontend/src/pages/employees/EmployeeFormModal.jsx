import { Modal, Form, Input, Select, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect } from 'react';
import { createEmployee, updateEmployee } from '../../api/employee.api';
import { ROLES, ROLE_LABELS } from '../../constants/roles';

const EmployeeFormModal = ({ visible, onCancel, onSuccess, initialValues }) => {
  const [form] = useForm();
  const isEdit = !!initialValues;

  useEffect(() => {
    if (visible) {
      if (initialValues) {
        form.setFieldsValue(initialValues);
      } else {
        form.resetFields();
      }
    }
  }, [visible, initialValues, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (isEdit) {
        await updateEmployee(initialValues.id, values);
        message.success('Cập nhật nhân viên thành công');
      } else {
        await createEmployee(values);
        message.success('Thêm nhân viên mới thành công');
      }
      onSuccess();
    } catch (err) {
      if (err.name !== 'ValidationError') {
        message.error(err.message || 'Có lỗi xảy ra');
      }
    }
  };

  return (
    <Modal
      title={isEdit ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên mới'}
      open={visible}
      onCancel={onCancel}
      onOk={handleSubmit}
      okText={isEdit ? 'Cập nhật' : 'Thêm mới'}
      cancelText="Hủy"
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ role: ROLES.WORKER }}
      >
        <Form.Item
          name="employee_code"
          label="Mã nhân viên"
          rules={[{ required: true, message: 'Vui lòng nhập mã nhân viên' }]}
        >
          <Input placeholder="VD: WK001" disabled={isEdit} />
        </Form.Item>

        <Form.Item
          name="full_name"
          label="Họ và tên"
          rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
        >
          <Input placeholder="VD: Nguyễn Văn A" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { type: 'email', message: 'Email không hợp lệ' },
            { required: !isEdit, message: 'Vui lòng nhập email để gửi lời mời' }
          ]}
        >
          <Input placeholder="VD: nv.a@pharma.com" />
        </Form.Item>

        <Form.Item
          name="department"
          label="Phòng ban / Tổ"
        >
          <Input placeholder="VD: Tổ 1" />
        </Form.Item>

        <Form.Item
          name="role"
          label="Vai trò"
          rules={[{ required: true }]}
        >
          <Select>
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <Select.Option key={value} value={value}>{label}</Select.Option>
            ))}
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default EmployeeFormModal;
