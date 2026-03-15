import { Modal, Upload, Button, Typography, message, Table } from 'antd';
import { InboxOutlined, DownloadOutlined } from '@ant-design/icons';
import { useState } from 'react';
import * as XLSX from 'xlsx';
import { importEmployees, getImportTemplate } from '../../api/employee.api';

const { Dragger } = Upload;
const { Text, Paragraph } = Typography;

const ImportExcelModal = ({ visible, onCancel, onSuccess }) => {
  const [fileList, setFileList] = useState([]);
  const [previewData, setPreviewData] = useState([]);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (info) => {
    const file = info.fileList[0]?.originFileObj;
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const workbook = XLSX.read(e.target.result, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(sheet);
        setPreviewData(data.slice(0, 5)); // Show first 5 rows
      };
      reader.readAsBinaryString(file);
      setFileList(info.fileList);
    } else {
      setPreviewData([]);
      setFileList([]);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await getImportTemplate();
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'template_nhan_vien.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      message.error('Không thể tải file mẫu');
    }
  };

  const handleImport = async () => {
    if (fileList.length === 0) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', fileList[0].originFileObj);

    try {
      await importEmployees(formData);
      message.success('Import nhân viên thành công');
      onSuccess();
    } catch (err) {
      message.error(err.message || 'Import thất bại');
    } finally {
      setUploading(false);
    }
  };

  const columns = [
    { title: 'Mã NV', dataIndex: 'employee_code', key: 'employee_code' },
    { title: 'Họ tên', dataIndex: 'full_name', key: 'full_name' },
    { title: 'Phòng ban', dataIndex: 'department', key: 'department' },
    { title: 'Vai trò', dataIndex: 'role', key: 'role' },
  ];

  return (
    <Modal
      title="Import nhân viên từ Excel"
      open={visible}
      onCancel={onCancel}
      onOk={handleImport}
      confirmLoading={uploading}
      okText="Bắt đầu Import"
      cancelText="Hủy"
      width={700}
    >
      <Paragraph>
        Vui lòng sử dụng file mẫu để đảm bảo dữ liệu đúng định dạng.
        <Button 
          type="link" 
          icon={<DownloadOutlined />} 
          onClick={handleDownloadTemplate}
          style={{ paddingLeft: 8 }}
        >
          Tải file mẫu
        </Button>
      </Paragraph>

      <Dragger
        beforeUpload={() => false}
        maxCount={1}
        fileList={fileList}
        onChange={handleFileChange}
        accept=".xlsx, .xls"
      >
        <p className="ant-upload-drag-icon"><InboxOutlined /></p>
        <p className="ant-upload-text">Nhấp hoặc kéo thả file vào đây để tải lên</p>
        <p className="ant-upload-hint">Chỉ chấp nhận file .xlsx hoặc .xls</p>
      </Dragger>

      {previewData.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <Text strong>Xem trước dữ liệu (5 dòng đầu):</Text>
          <Table 
            size="small" 
            dataSource={previewData} 
            columns={columns} 
            pagination={false} 
            rowKey={(record, index) => index}
            style={{ marginTop: 8 }}
          />
        </div>
      )}
    </Modal>
  );
};

export default ImportExcelModal;
