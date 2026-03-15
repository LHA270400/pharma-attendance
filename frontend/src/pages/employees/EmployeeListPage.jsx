import { Table, Button, Space, Input, Tag, Popconfirm, message } from 'antd';
import { PlusOutlined, FileExcelOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { useState, useEffect, useCallback } from 'react';
import PageHeader from '../../components/common/PageHeader';
import EmployeeFormModal from './EmployeeFormModal';
import ImportExcelModal from './ImportExcelModal';
import { getEmployees, deactivateEmployee } from '../../api/employee.api';
import { ROLE_LABELS } from '../../constants/roles';
import useUIStore from '../../store/uiStore';

const EmployeeListPage = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [isFormModalVisible, setIsFormModalVisible] = useState(false);
  const [isImportModalVisible, setIsImportModalVisible] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const setPageTitle = useUIStore(state => state.setPageTitle);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getEmployees({ search: searchText });
      setEmployees(data);
    } catch (err) {
      message.error('Không thể tải danh sách nhân viên');
    } finally {
      setLoading(false);
    }
  }, [searchText]);

  useEffect(() => {
    setPageTitle('Quản Lý Nhân Viên');
    fetchEmployees();
  }, [fetchEmployees, setPageTitle]);

  const handleDelete = async (id) => {
    try {
      await deactivateEmployee(id);
      message.success('Đã vô hiệu hóa nhân viên');
      fetchEmployees();
    } catch (err) {
      message.error('Lỗi khi vô hiệu hóa nhân viên');
    }
  };

  const columns = [
    {
      title: 'Mã NV',
      dataIndex: 'employee_code',
      key: 'employee_code',
      sorter: (a, b) => a.employee_code.localeCompare(b.employee_code),
    },
    {
      title: 'Họ tên',
      dataIndex: 'full_name',
      key: 'full_name',
    },
    {
      title: 'Phòng ban',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: 'Vai trò',
      dataIndex: 'role',
      key: 'role',
      render: (role) => <Tag color="blue">{ROLE_LABELS[role] || role}</Tag>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (active) => active ? <Tag color="green">Hoạt động</Tag> : <Tag color="red">Đã nghỉ</Tag>,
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
              setEditingEmployee(record);
              setIsFormModalVisible(true);
            }} 
          />
          <Popconfirm
            title="Vô hiệu hóa nhân viên này?"
            description="Nhân viên sẽ không thể đăng nhập vào hệ thống."
            onConfirm={() => handleDelete(record.id)}
            okText="Đồng ý"
            cancelText="Hủy"
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="employee-list-page">
      <PageHeader 
        title="Quản Lý Nhân Viên" 
        subTitle="Thêm, sửa, xóa và quản lý thông tin nhân sự trong nhà máy"
        extra={
          <Space>
            <Button 
              icon={<FileExcelOutlined />} 
              onClick={() => setIsImportModalVisible(true)}
            >
              Import Excel
            </Button>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={() => {
                setEditingEmployee(null);
                setIsFormModalVisible(true);
              }}
            >
              Thêm nhân viên
            </Button>
          </Space>
        }
      />

      <div style={{ marginBottom: 16 }}>
        <Input
          placeholder="Tìm kiếm theo mã hoặc tên nhân viên..."
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ width: 300 }}
          allowClear
        />
      </div>

      <Table 
        columns={columns} 
        dataSource={employees} 
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <EmployeeFormModal 
        visible={isFormModalVisible}
        onCancel={() => setIsFormModalVisible(false)}
        initialValues={editingEmployee}
        onSuccess={() => {
          setIsFormModalVisible(false);
          fetchEmployees();
        }}
      />

      <ImportExcelModal 
        visible={isImportModalVisible}
        onCancel={() => setIsImportModalVisible(false)}
        onSuccess={() => {
          setIsImportModalVisible(false);
          fetchEmployees();
        }}
      />
    </div>
  );
};

export default EmployeeListPage;
