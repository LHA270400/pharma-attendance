import { Table, Card, Form, DatePicker, Button, Space, message, Tag, Popconfirm, Select, Typography } from 'antd';
import { SearchOutlined, FileExcelOutlined, ReloadOutlined, CheckOutlined, CloseOutlined, UndoOutlined } from '@ant-design/icons';
import { useState, useEffect, useCallback } from 'react';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import PageHeader from '../../components/common/PageHeader';
import { getAttendanceReport, exportAttendanceReport } from '../../api/report.api';
import { checkIn, markAbsent, undoCheckIn } from '../../api/attendance.api';
import useUIStore from '../../store/uiStore';
import StatusBadge from '../../components/common/StatusBadge';

dayjs.extend(isoWeek);
const { Text } = Typography;

const ReportPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [form] = Form.useForm();
  const setPageTitle = useUIStore(state => state.setPageTitle);

  const fetchReport = useCallback(async (values) => {
    setLoading(true);
    try {
      const startDate = values?.week?.startOf('isoWeek').format('YYYY-MM-DD');
      const params = {
        startDate,
        endDate: values?.week?.endOf('isoWeek').format('YYYY-MM-DD'),
        department: values?.department
      };
      const result = await getAttendanceReport(params);
      setData(result.map(item => ({ ...item, key: item.registration_id })));
    } catch (err) {
      message.error('Không thể tải báo cáo');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPageTitle('Báo Cáo & Điểm Danh');
    fetchReport({ week: dayjs() });
  }, [fetchReport, setPageTitle]);

  const handleAction = async (registrationId, action) => {
    try {
      if (action === 'checkin') await checkIn(registrationId);
      else if (action === 'undo-checkin') await undoCheckIn(registrationId);
      
      message.success("Thao tác thành công");
      fetchReport(form.getFieldsValue());
    } catch (error) {
      message.error(error.message || "Lỗi thao tác");
    }
  };

  const handleMarkAbsent = async (registrationId) => {
    try {
      await markAbsent(registrationId, { reason: 'Vắng mặt' });
      message.success("Đã ghi nhận vắng mặt");
      fetchReport(form.getFieldsValue());
    } catch (error) {
      message.error(error.message || "Lỗi thao tác");
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const values = form.getFieldsValue();
      const params = {
        week_start: values?.week?.startOf('isoWeek').format('YYYY-MM-DD'),
        department: values?.department
      };
      const response = await exportAttendanceReport(params);
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bao_cao_diem_danh_${dayjs().format('YYYYMMDD')}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      message.success('Đã tải xuống báo cáo');
    } catch (err) {
      message.error('Xuất báo cáo thất bại');
    } finally {
      setExporting(false);
    }
  };

  const getDayLabel = (dayNum) => {
    const days = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'];
    return days[dayNum - 1] || dayNum;
  };

  const columns = [
    { 
      title: 'Ngày', 
      key: 'date', 
      width: 100,
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <Text strong>{getDayLabel(r.day_of_week)}</Text>
          <Text type="secondary" style={{ fontSize: 11 }}>
            {dayjs(r.week_start_date).add(r.day_of_week - 1, 'day').format('DD/MM')}
          </Text>
        </Space>
      )
    },
    { 
      title: 'Nhân viên', 
      key: 'employee',
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <strong>{r.full_name}</strong>
          <Text type="secondary" style={{ fontSize: 12 }}>{r.employee_code} - {r.department}</Text>
        </Space>
      )
    },
    { title: 'Ca', dataIndex: 'shift_name', key: 'shift_name' },
    { title: 'Công đoạn', dataIndex: 'stage_name', key: 'stage_name' },
    { 
      title: 'Giờ vào/ra', 
      key: 'times',
      render: (_, r) => (
        <Text style={{ fontSize: 13 }}>
          {r.checkin_time ? dayjs(r.checkin_time).format('HH:mm') : '--'} - {r.checkout_time ? dayjs(r.checkout_time).format('HH:mm') : '--'}
        </Text>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusBadge status={status} type="attendance" />
    },
    {
      title: 'Điểm danh',
      key: 'action',
      align: 'right',
      render: (_, record) => {
        const { status, registration_id } = record;
        return (
          <Space>
            {status === 'PENDING' && (
              <>
                <Button 
                  size="small" 
                  type="primary" 
                  icon={<CheckOutlined />} 
                  onClick={() => handleAction(registration_id, 'checkin')}
                >
                  Có mặt
                </Button>
                <Popconfirm title="Xác nhận vắng mặt?" onConfirm={() => handleMarkAbsent(registration_id)}>
                  <Button size="small" danger ghost icon={<CloseOutlined />}>Vắng</Button>
                </Popconfirm>
              </>
            )}
            
            {(status === 'CHECKED_IN' || status === 'ABSENT' || status === 'CHECKED_OUT') && (
              <Popconfirm title="Loại bỏ kết quả điểm danh?" onConfirm={() => handleAction(registration_id, 'undo-checkin')}>
                <Button size="small" icon={<UndoOutlined />} title="Hoàn tác" />
              </Popconfirm>
            )}
          </Space>
        );
      }
    }
  ];

  return (
    <div>
      <PageHeader 
        title="Báo Cáo & Điểm Danh Tuần" 
        subTitle="Quản lý điểm danh và xem báo cáo theo tuần" 
      />

      <Card style={{ marginBottom: 24 }} size="small">
        <Form 
          form={form} 
          layout="inline" 
          onFinish={fetchReport}
          initialValues={{ week: dayjs() }}
        >
          <Form.Item name="week" label="Chọn Tuần">
            <DatePicker picker="week" format="[Tuần] ww - YYYY" />
          </Form.Item>
          
          <Form.Item name="department" label="Tòa/Tổ">
            <Select 
              style={{ width: 180 }}
              allowClear
              placeholder="Tất cả bộ phận"
              options={[
                { value: 'Sản xuất A', label: 'Sản xuất A' },
                { value: 'Sản xuất B', label: 'Sản xuất B' },
                { value: 'Đóng gói', label: 'Đóng gói' },
              ]}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} htmlType="submit" loading={loading}>
                Xem dữ liệu
              </Button>
              <Button 
                icon={<FileExcelOutlined />} 
                onClick={handleExport} 
                loading={exporting}
                disabled={data.length === 0}
              >
                Xuất Excel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Table 
        columns={columns} 
        dataSource={data} 
        loading={loading} 
        rowKey="registration_id" 
        pagination={{ pageSize: 50 }}
        size="middle"
      />
    </div>
  );
};

export default ReportPage;
