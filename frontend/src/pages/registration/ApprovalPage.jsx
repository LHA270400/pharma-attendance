import { useState, useEffect, useCallback } from 'react';
import { Card, Table, Select, Button, Typography, message, Modal, Input, Space, Alert } from 'antd';
import { CheckOutlined, CloseOutlined, CalendarOutlined, CheckSquareOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { getTeamRegistrations, approveRegistration, rejectRegistration, bulkApproveRegistrations } from '../../api/registration.api';
import { useWeekRange } from '../../hooks/useWeekRange';
import useUIStore from '../../store/uiStore';
import { REGISTRATION_STATUS } from '../../constants/status';

const { Text } = Typography;
const { TextArea } = Input;

const DAY_NAMES = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];

const ApprovalPage = () => {
  const { weekRange, nextWeek, prevWeek } = useWeekRange();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState(REGISTRATION_STATUS.PENDING);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [rejectModalParams, setRejectModalParams] = useState({ visible: false, id: null, reason: '' });
  const setPageTitle = useUIStore(state => state.setPageTitle);

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const params = { 
        week_start: weekRange.start.format('YYYY-MM-DD'),
        status: filterStatus === 'ALL' ? undefined : filterStatus
      };
      const res = await getTeamRegistrations(params);
      setData(res.map(item => ({ ...item, key: item.id })));
    } catch (error) {
      message.error("Lỗi khi tải danh sách đăng ký");
    } finally {
      setLoading(false);
    }
  }, [weekRange.start, filterStatus]);

  useEffect(() => {
    setPageTitle('Duyệt Đăng Ký Ca');
    fetchRegistrations();
  }, [fetchRegistrations, setPageTitle]);

  const handleApprove = async (id) => {
    try {
      await approveRegistration(id);
      message.success("Đã duyệt đăng ký");
      fetchRegistrations();
    } catch (error) {
      message.error(error.message || "Lỗi duyệt ca");
    }
  };

  const handleReject = async () => {
    if (!rejectModalParams.reason) return message.warning("Vui lòng nhập lý do");
    try {
      await rejectRegistration(rejectModalParams.id, { reason: rejectModalParams.reason });
      message.success("Đã từ chối đăng ký");
      setRejectModalParams({ visible: false, id: null, reason: '' });
      fetchRegistrations();
    } catch (error) {
      message.error(error.message || "Lỗi từ chối");
    }
  };

  const handleBulkApprove = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      setLoading(true);
      const res = await bulkApproveRegistrations({ ids: selectedRowKeys });
      message.success(`Đã duyệt đồng loạt ${res.results?.length || 0} ca`);
      setSelectedRowKeys([]);
      fetchRegistrations();
    } catch (error) {
      message.error("Lỗi duyệt đồng loạt");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: 'Nhân Viên', dataIndex: 'employee_name', key: 'employee_name', render: t => <strong>{t}</strong> },
    { title: 'Thứ', dataIndex: 'day_of_week', key: 'day_of_week', render: val => DAY_NAMES[val - 1] },
    { title: 'Ca', dataIndex: 'shift_name', key: 'shift_name' },
    { title: 'Công đoạn', dataIndex: 'stage_name', key: 'stage_name' },
    { 
      title: 'Trạng Thái', 
      dataIndex: 'status', 
      key: 'status',
      render: (val, record) => (
        <Space direction="vertical" size={0}>
          <StatusBadge status={val} />
          {val === REGISTRATION_STATUS.REJECTED && record.rejection_reason && (
            <Text type="secondary" style={{ fontSize: 12 }}>{record.rejection_reason}</Text>
          )}
        </Space>
      )
    },
    {
      title: 'Hành Động',
      key: 'action',
      align: 'right',
      render: (_, record) => {
        if (record.status !== REGISTRATION_STATUS.PENDING) return null;
        return (
          <Space>
            <Button size="small" type="primary" ghost icon={<CheckOutlined />} onClick={() => handleApprove(record.id)}>Duyệt</Button>
            <Button size="small" danger ghost icon={<CloseOutlined />} onClick={() => setRejectModalParams({ visible: true, id: record.id, reason: '' })}>Từ chối</Button>
          </Space>
        );
      }
    }
  ];

  return (
    <div>
      <PageHeader 
        title="Duyệt Ca Tuần" 
        subTitle={`Tuần: ${weekRange.start.format('DD/MM/YYYY')} - ${weekRange.end.format('DD/MM/YYYY')}`}
        extra={
          <Space>
            <Button icon={<CalendarOutlined />} onClick={prevWeek}>Tuần trước</Button>
            <Button icon={<CalendarOutlined />} onClick={nextWeek}>Tuần sau</Button>
          </Space>
        }
      />

      <Card style={{ marginBottom: 16 }}>
        <Space size="large">
          <Space>
            <Text strong>Trạng thái: </Text>
            <Select 
              value={filterStatus} 
              onChange={setFilterStatus} 
              style={{ width: 150 }}
              options={[
                { value: 'ALL', label: 'Tất cả' },
                { value: REGISTRATION_STATUS.PENDING, label: 'Chờ duyệt' },
                { value: REGISTRATION_STATUS.APPROVED, label: 'Đã duyệt' },
                { value: REGISTRATION_STATUS.REJECTED, label: 'Từ chối' },
              ]}
            />
          </Space>
          <Button 
            onClick={() => setFilterStatus(REGISTRATION_STATUS.PENDING)}
          >
            Đặt lại
          </Button>
          <Button 
            type="primary" 
            icon={<CheckSquareOutlined />} 
            onClick={handleBulkApprove} 
            disabled={selectedRowKeys.length === 0}
            loading={loading}
          >
            Duyệt {selectedRowKeys.length} ca đã chọn
          </Button>
        </Space>
      </Card>

      <Table 
        columns={columns} 
        dataSource={data} 
        rowKey="id" 
        pagination={{ pageSize: 20 }}
        loading={loading}
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
          getCheckboxProps: (record) => ({
            disabled: record.status !== REGISTRATION_STATUS.PENDING,
          }),
        }}
      />

      <Modal
        title="Từ chối đăng ký ca"
        open={rejectModalParams.visible}
        onOk={handleReject}
        onCancel={() => setRejectModalParams({ visible: false, id: null, reason: '' })}
        okText="Xác nhận từ chối"
        okButtonProps={{ danger: true }}
        cancelText="Hủy"
        destroyOnClose
      >
        <Alert message="Lưu ý: Bạn phải nhập lý do khi từ chối đăng ký của nhân viên." type="warning" showIcon style={{ marginBottom: 16 }} />
        <TextArea 
          rows={4} 
          placeholder="Lý do từ chối..." 
          value={rejectModalParams.reason}
          onChange={(e) => setRejectModalParams(prev => ({ ...prev, reason: e.target.value }))}
        />
      </Modal>
    </div>
  );
};

export default ApprovalPage;
