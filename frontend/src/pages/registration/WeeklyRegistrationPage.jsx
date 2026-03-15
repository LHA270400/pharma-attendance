import { useState, useEffect, useCallback } from 'react';
import { Card, Table, Select, Button, Typography, message, Alert, Switch, Space } from 'antd';
import { CalendarOutlined, SaveOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { getMyWeekRegistration, saveRegistration } from '../../api/registration.api';
import { getShifts } from '../../api/shift.api';
import { getStages } from '../../api/stage.api';
import { useWeekRange } from '../../hooks/useWeekRange';
import useUIStore from '../../store/uiStore';
import { REGISTRATION_STATUS } from '../../constants/status';

const { Text } = Typography;

const DAY_NAMES = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

const WeeklyRegistrationPage = () => {
  const { weekRange, nextWeek, prevWeek, days } = useWeekRange(dayjs().add(1, 'week'));
  const [shifts, setShifts] = useState([]);
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({});
  const setPageTitle = useUIStore(state => state.setPageTitle);

  const fetchBaseData = async () => {
    try {
      const [shRes, stRes] = await Promise.all([getShifts(), getStages()]);
      setShifts(shRes);
      setStages(stRes);
    } catch (err) {
      message.error("Lỗi tải danh mục");
    }
  };

  const fetchMyRegistration = useCallback(async () => {
    setFetching(true);
    try {
      const serverData = await getMyWeekRegistration({ week_start: weekRange.start.format('YYYY-MM-DD') });
      const initData = {};
      
      // Initialize with default day_off
      for (let i = 1; i <= 7; i++) {
        initData[i] = { day_off: true };
      }
      
      if (serverData && serverData.length > 0) {
        serverData.forEach(item => {
          initData[item.day_of_week] = {
            shift_id: item.shift_id,
            stage_id: item.stage_id,
            day_off: false,
            server_status: item.status
          };
        });
      }
      
      setFormData(initData);
    } catch (err) {
      message.error("Không thể tải đăng ký");
    } finally {
      setFetching(false);
    }
  }, [weekRange.start]);

  useEffect(() => {
    setPageTitle('Đăng Ký Ca Làm Việc');
    fetchBaseData();
  }, [setPageTitle]);

  useEffect(() => {
    fetchMyRegistration();
  }, [fetchMyRegistration]);

  const handleChange = (dayIndex, field, value) => {
    const updated = { ...formData, [dayIndex]: { ...formData[dayIndex], [field]: value } };
    
    if ((field === 'shift_id' || field === 'stage_id') && value) {
      updated[dayIndex].day_off = false;
    }

    if (field === 'day_off' && value === true) {
      updated[dayIndex].shift_id = null;
      updated[dayIndex].stage_id = null;
    }

    setFormData(updated);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const daysPayload = [];
      
      for (let i = 1; i <= 7; i++) {
        const dayData = formData[i];
        if (!dayData.day_off) {
          if (!dayData.shift_id || !dayData.stage_id) {
            throw new Error(`Vui lòng chọn Ca và Khâu cho ${DAY_NAMES[i-1]}`);
          }
          daysPayload.push({
            day_of_week: i,
            date: days[i-1].format('YYYY-MM-DD'),
            shift_id: dayData.shift_id,
            stage_id: dayData.stage_id,
          });
        }
      }

      await saveRegistration({
        week_start_date: weekRange.start.format('YYYY-MM-DD'),
        days: daysPayload
      });

      message.success('Đã gửi đăng ký thành công!');
      fetchMyRegistration();
    } catch (err) {
      message.error(err.message || 'Lỗi gửi đăng ký');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Ngày',
      key: 'day',
      width: '15%',
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <strong>{DAY_NAMES[r.day_index - 1]}</strong>
          <Text type="secondary">{days[r.day_index - 1].format('DD/MM')}</Text>
        </Space>
      )
    },
    {
      title: 'Đăng Ký Nghỉ',
      key: 'day_off',
      width: '15%',
      align: 'center',
      render: (_, r) => (
        <Switch 
          checked={formData[r.day_index]?.day_off} 
          onChange={(v) => handleChange(r.day_index, 'day_off', v)}
          disabled={formData[r.day_index]?.server_status === REGISTRATION_STATUS.APPROVED}
        />
      )
    },
    {
      title: 'Ca làm việc',
      key: 'shift',
      width: '25%',
      render: (_, r) => {
        const data = formData[r.day_index] || {};
        return (
          <Select 
            style={{ width: '100%' }}
            placeholder="Chọn Ca"
            disabled={data.day_off || data.server_status === REGISTRATION_STATUS.APPROVED}
            value={data.shift_id}
            onChange={(v) => handleChange(r.day_index, 'shift_id', v)}
            options={shifts.map(s => ({ value: s.id, label: s.name }))}
          />
        );
      }
    },
    {
      title: 'Khâu sản xuất',
      key: 'stage',
      width: '30%',
      render: (_, r) => {
        const data = formData[r.day_index] || {};
        return (
          <Select 
            style={{ width: '100%' }}
            placeholder="Chọn Khâu"
            disabled={!data.shift_id || data.day_off || data.server_status === REGISTRATION_STATUS.APPROVED}
            value={data.stage_id}
            onChange={(v) => handleChange(r.day_index, 'stage_id', v)}
            options={stages.map(s => ({ value: s.id, label: s.name }))}
          />
        );
      }
    },
    {
      title: 'Trạng thái',
      key: 'status',
      width: '15%',
      align: 'center',
      render: (_, r) => formData[r.day_index]?.server_status && <StatusBadge status={formData[r.day_index].server_status} />
    }
  ];

  const tableData = Array.from({ length: 7 }, (_, i) => ({ key: i + 1, day_index: i + 1 }));

  return (
    <div>
      <PageHeader 
        title="Đăng Ký Ca Làm Việc" 
        subTitle={`Tuần: ${weekRange.start.format('DD/MM/YYYY')} - ${weekRange.end.format('DD/MM/YYYY')}`}
        extra={
          <Space>
            <Button icon={<CalendarOutlined />} onClick={prevWeek}>Tuần trước</Button>
            <Button icon={<CalendarOutlined />} onClick={nextWeek}>Tuần sau</Button>
          </Space>
        }
      />

      <Alert 
        message="Vui lòng hoàn thành đăng ký ca trước Chủ Nhật hàng tuần." 
        type="info" 
        showIcon 
        style={{ marginBottom: 24 }}
      />

      <Card loading={fetching}>
        <Table 
          columns={columns} 
          dataSource={tableData} 
          pagination={false}
          rowClassName={(record) => formData[record.day_index]?.day_off ? 'row-disabled' : ''}
        />

        <div style={{ marginTop: 24, textAlign: 'right' }}>
          <Button 
            type="primary" 
            size="large" 
            icon={<SaveOutlined />} 
            onClick={handleSubmit}
            loading={loading}
            disabled={fetching}
            style={{ minWidth: 200 }}
          >
            LƯU ĐĂNG KÝ
          </Button>
        </div>
      </Card>
      
      <style>{`
        .row-disabled { background-color: #fafafa; opacity: 0.8; }
        .row-disabled td { color: #bfbfbf; }
      `}</style>
    </div>
  );
};

export default WeeklyRegistrationPage;
