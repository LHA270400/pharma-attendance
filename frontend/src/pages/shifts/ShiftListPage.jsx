import { Table, Button, Space, Tag, Modal, Form, Input, TimePicker, Switch, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useState, useEffect, useCallback } from 'react';
import dayjs from 'dayjs';
import PageHeader from '../../components/common/PageHeader';
import { getShifts, createShift, updateShift, toggleShift } from '../../api/shift.api';
import useUIStore from '../../store/uiStore';

const ShiftListPage = () => {
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingShift, setEditingShift] = useState(null);
  const [form] = Form.useForm();
  const setPageTitle = useUIStore(state => state.setPageTitle);

  const fetchShifts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getShifts();
      setShifts(data);
    } catch (err) {
      message.error('Không thể tải danh sách ca làm việc');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPageTitle('Danh Mục Ca Làm Việc');
    fetchShifts();
  }, [fetchShifts, setPageTitle]);

  const handleToggle = async (id) => {
    try {
      await toggleShift(id);
      message.success('Đã cập nhật trạng thái ca');
      fetchShifts();
    } catch (err) {
      message.error('Lỗi khi cập nhật trạng thái');
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        ...values,
        start_time: values.start_time.format('HH:mm:ss'),
        end_time: values.end_time.format('HH:mm:ss'),
      };

      if (editingShift) {
        await updateShift(editingShift.id, payload);
        message.success('Cập nhật ca thành công');
      } else {
        await createShift(payload);
        message.success('Thêm ca mới thành công');
      }
      setIsModalVisible(false);
      fetchShifts();
    } catch (err) {
      if (err.name !== 'ValidationError') {
        message.error(err.message || 'Có lỗi xảy ra');
      }
    }
  };

  const columns = [
    { title: 'Tên ca', dataIndex: 'name', key: 'name' },
    { title: 'Giờ bắt đầu', dataIndex: 'start_time', key: 'start_time' },
    { title: 'Giờ kết thúc', dataIndex: 'end_time', key: 'end_time' },
    { 
      title: 'Qua đêm', 
      dataIndex: 'is_overnight', 
      key: 'is_overnight',
      render: (val) => val ? <Tag color="purple">Có</Tag> : <Tag>Không</Tag>
    },
    {
      title: 'Trạng thái',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (active) => <Tag color={active ? 'green' : 'red'}>{active ? 'Đang dùng' : 'Ngừng dùng'}</Tag>
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => {
              setEditingShift(record);
              form.setFieldsValue({
                ...record,
                start_time: dayjs(record.start_time, 'HH:mm:ss'),
                end_time: dayjs(record.end_time, 'HH:mm:ss'),
              });
              setIsModalVisible(true);
            }} 
          />
          <Button 
            type="text" 
            danger={record.is_active} 
            icon={record.is_active ? <DeleteOutlined /> : <PlusOutlined />} 
            onClick={() => handleToggle(record.id)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader 
        title="Danh Mục Ca Làm Việc" 
        subTitle="Cấu hình các ca làm việc trong nhà máy"
        extra={
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => {
              setEditingShift(null);
              form.resetFields();
              setIsModalVisible(true);
            }}
          >
            Thêm ca mới
          </Button>
        }
      />

      <Table columns={columns} dataSource={shifts} loading={loading} rowKey="id" pagination={false} />

      <Modal
        title={editingShift ? 'Chỉnh sửa ca làm việc' : 'Thêm ca làm việc mới'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={handleSave}
        destroyOnClose
      >
        <Form form={form} layout="vertical" initialValues={{ is_overnight: false }}>
          <Form.Item name="name" label="Tên ca" rules={[{ required: true }]}>
            <Input placeholder="VD: Ca sáng" />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="start_time" label="Giờ bắt đầu" rules={[{ required: true }]} style={{ flex: 1 }}>
              <TimePicker format="HH:mm" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="end_time" label="Giờ kết thúc" rules={[{ required: true }]} style={{ flex: 1 }}>
              <TimePicker format="HH:mm" style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item name="is_overnight" label="Ca qua đêm" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ShiftListPage;
