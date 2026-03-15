import { Table, Button, Space, Tag, Modal, Form, Input, InputNumber, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useState, useEffect, useCallback } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { getStages, createStage, updateStage, toggleStage } from '../../api/stage.api';
import useUIStore from '../../store/uiStore';

const StageListPage = () => {
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingStage, setEditingStage] = useState(null);
  const [form] = Form.useForm();
  const setPageTitle = useUIStore(state => state.setPageTitle);

  const fetchStages = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getStages();
      setStages(data);
    } catch (err) {
      message.error('Không thể tải danh sách công đoạn');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPageTitle('Danh Mục Công Đoạn');
    fetchStages();
  }, [fetchStages, setPageTitle]);

  const handleToggle = async (id) => {
    try {
      await toggleStage(id);
      message.success('Đã cập nhật trạng thái công đoạn');
      fetchStages();
    } catch (err) {
      message.error('Lỗi khi cập nhật trạng thái');
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (editingStage) {
        await updateStage(editingStage.id, values);
        message.success('Cập nhật công đoạn thành công');
      } else {
        await createStage(values);
        message.success('Thêm công đoạn mới thành công');
      }
      setIsModalVisible(false);
      fetchStages();
    } catch (err) {
      if (err.name !== 'ValidationError') {
        message.error(err.message || 'Có lỗi xảy ra');
      }
    }
  };

  const columns = [
    { title: 'Mã công đoạn', dataIndex: 'code', key: 'code' },
    { title: 'Tên công đoạn', dataIndex: 'name', key: 'name' },
    { title: 'NV Tối thiểu', dataIndex: 'min_workers', key: 'min_workers' },
    { title: 'NV Tối đa', dataIndex: 'max_workers', key: 'max_workers' },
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
              setEditingStage(record);
              form.setFieldsValue(record);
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
        title="Danh Mục Công Đoạn" 
        subTitle="Quản lý các khâu sản xuất và giới hạn nhân sự"
        extra={
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => {
              setEditingStage(null);
              form.resetFields();
              setIsModalVisible(true);
            }}
          >
            Thêm công đoạn
          </Button>
        }
      />

      <Table columns={columns} dataSource={stages} loading={loading} rowKey="id" pagination={false} />

      <Modal
        title={editingStage ? 'Chỉnh sửa công đoạn' : 'Thêm công đoạn mới'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={handleSave}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="code" label="Mã công đoạn" rules={[{ required: true }]}>
            <Input placeholder="VD: DG" disabled={!!editingStage} />
          </Form.Item>
          <Form.Item name="name" label="Tên công đoạn" rules={[{ required: true }]}>
            <Input placeholder="VD: Đóng gói" />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="min_workers" label="Số NV tối thiểu" rules={[{ required: true }]} style={{ flex: 1 }}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="max_workers" label="Số NV tối đa" rules={[{ required: true }]} style={{ flex: 1 }}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default StageListPage;
