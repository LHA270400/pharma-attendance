import { useState, useEffect, useCallback } from 'react';
import { Card, Table, Select, Button, Typography, Tag, message, Space, Popconfirm, DatePicker } from 'antd';
import { CheckOutlined, CloseOutlined, UndoOutlined, TeamOutlined, ExportOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { getTodayAttendance, checkIn, checkOut, undoCheckIn, markAbsent } from '../../api/attendance.api';
import { exportAttendanceReport } from '../../api/report.api';
import useUIStore from '../../store/uiStore';

const { Text } = Typography;

const AttendancePage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [filterDepartment, setFilterDepartment] = useState(null);
  const [filterStatus, setFilterStatus] = useState(null);
  const setPageTitle = useUIStore(state => state.setPageTitle);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const params = { 
        date: selectedDate.format('YYYY-MM-DD'),
        department: filterDepartment || undefined,
        status: filterStatus || undefined
      };
      const res = await getTodayAttendance(params);
      setData(res.map(item => ({ ...item, key: item.registration_id })));
    } catch (error) {
      message.error("Lỗi tải dữ liệu điểm danh");
    } finally {
      setLoading(false);
    }
  }, [selectedDate, filterDepartment, filterStatus]);

  useEffect(() => {
    setPageTitle('Điểm Danh Hàng Ngày');
    fetchAttendance();
  }, [fetchAttendance, setPageTitle]);

  const handleAction = async (registrationId, action) => {
    try {
      if (action === 'checkin') await checkIn(registrationId);
      else if (action === 'checkout') await checkOut(registrationId);
      else if (action === 'undo-checkin') await undoCheckIn(registrationId);
      
      message.success("Thao tác thành công");
      fetchAttendance();
    } catch (error) {
      message.error(error.message || "Lỗi thao tác");
    }
  };

  const handleMarkAbsent = async (registrationId) => {
    try {
      await markAbsent(registrationId, { reason: 'Vắng mặt không phép' });
      message.success("Đã ghi nhận vắng mặt");
      fetchAttendance();
    } catch (error) {
      message.error(error.message || "Lỗi thao tác");
    }
  };

  const handleExport = async () => {
    try {
      const response = await exportAttendanceReport({ 
        startDate: selectedDate.format('YYYY-MM-DD'),
        endDate: selectedDate.format('YYYY-MM-DD')
      });
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `DiemDanh_${selectedDate.format('DDMMYYYY')}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      message.error("Lỗi xuất file Excel");
    }
  };

  const columns = [
    { 
      title: 'Nhân Viên', 
      key: 'employee',
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <strong>{r.full_name}</strong>
          <Text type="secondary" style={{ fontSize: 12 }}>{r.employee_code} - {r.department}</Text>
        </Space>
      )
    },
    {
      title: 'Ngày',
      key: 'date',
      width: '10%',
      render: () => selectedDate.format('DD/MM/YYYY')
    },
    { title: 'Ca', dataIndex: 'shift_name', key: 'shift_name' },
    { title: 'Công đoạn', dataIndex: 'stage_name', key: 'stage_name' },
    { 
      title: 'Giờ vào', 
      dataIndex: 'check_in_time', 
      key: 'check_in_time',
      render: val => val ? dayjs(val, 'HH:mm:ss').format('HH:mm') : '-'
    },
    { 
      title: 'Giờ ra', 
      dataIndex: 'check_out_time', 
      key: 'check_out_time',
      render: val => val ? dayjs(val, 'HH:mm:ss').format('HH:mm') : '-'
    },
    { 
      title: 'Trạng Thái', 
      dataIndex: 'status', 
      key: 'status',
      render: (val) => <StatusBadge status={val} type="attendance" />
    },
    {
      title: 'Thao Tác',
      key: 'action',
      align: 'right',
      render: (_, record) => {
        const { status, registration_id } = record;
        return (
          <Space>
            {status === 'PENDING' && (
              <>
                <Button size="small" type="primary" onClick={() => handleAction(registration_id, 'checkin')}>Vào Ca</Button>
                <Popconfirm title="Xác nhận vắng mặt?" onConfirm={() => handleMarkAbsent(registration_id)}>
                  <Button size="small" danger ghost>Vắng</Button>
                </Popconfirm>
              </>
            )}
            
            {status === 'CHECKED_IN' && !record.check_out_time && (
              <>
                <Button size="small" type="primary" ghost onClick={() => handleAction(registration_id, 'checkout')}>Ra Ca</Button>
                <Popconfirm title="Hoàn tác vào ca?" onConfirm={() => handleAction(registration_id, 'undo-checkin')}>
                  <Button size="small" icon={<UndoOutlined />} />
                </Popconfirm>
              </>
            )}
          </Space>
        );
      }
    }
  ];

  return (
    <div>
      <PageHeader 
        title="Điểm Danh Hàng Ngày" 
        subTitle="Quản lý vào ca / ra ca của nhân viên sản xuất"
        extra={
          <Button icon={<ExportOutlined />} onClick={handleExport}>
            Xuất Excel Hôm Nay
          </Button>
        }
      />

      <Card style={{ marginBottom: 16 }}>
        <Space size="large">
          <Space>
            <Text strong>Ngày: </Text>
            <DatePicker 
              value={selectedDate} 
              onChange={(d) => setSelectedDate(d || dayjs())} 
              format="DD/MM/YYYY"
              allowClear={false}
            />
          </Space>
          <Space>
            <Text strong>Tòa/Tổ: </Text>
            <Select 
              value={filterDepartment} 
              onChange={setFilterDepartment} 
              style={{ width: 160 }}
              allowClear
              placeholder="Tất cả bộ phận"
              options={[
                { value: 'Sản xuất A', label: 'Sản xuất A' },
                { value: 'Sản xuất B', label: 'Sản xuất B' },
                { value: 'Đóng gói', label: 'Đóng gói' },
              ]}
            />
          </Space>
          <Space>
            <Text strong>Trạng thái: </Text>
            <Select 
              value={filterStatus} 
              onChange={setFilterStatus} 
              style={{ width: 160 }}
              allowClear
              placeholder="Tất cả trạng thái"
              options={[
                { value: 'PENDING', label: 'Chờ điểm danh' },
                { value: 'CHECKED_IN', label: 'Đã vào ca' },
                { value: 'CHECKED_OUT', label: 'Đã ra ca' },
                { value: 'ABSENT', label: 'Vắng mặt' },
              ]}
            />
          </Space>
          <Button 
            onClick={() => {
              setSelectedDate(dayjs());
              setFilterDepartment(null);
              setFilterStatus(null);
            }}
          >
            Đặt lại
          </Button>
        </Space>
      </Card>

      <Table 
        columns={columns} 
        dataSource={data} 
        rowKey="registration_id" 
        pagination={{ pageSize: 20 }}
        loading={loading}
      />
    </div>
  );
};

export default AttendancePage;
