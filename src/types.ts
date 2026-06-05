export interface SampleRecord {
  id: string;
  name: string;
  workshop: string;
  node: string;
  status: 'pending' | 'analyzing' | 'completed' | 'error' | 'submitted';
  time: string;
  priority?: boolean;
  productModel?: string;
  creator?: string;
  batchNumber?: string;
  items?: DetectionItem[];
  rejectionRemark?: string;
  requireAudit?: boolean;
}

export interface DetectionItem {
  id?: string;
  resultType?: 'number' | 'text' | 'enum';
  name: string;
  standard: string;
  unit: string;
  method: string;
  content?: string;
  status?: 'pending' | 'approved' | 'rejected' | 'active' | 'disabled';
  remark?: string;
}

export interface DetectionStandard extends DetectionItem {
  id: string;
  category: string;
  analysisCenter: string;
  createdAt: string;
  resultType?: 'number' | 'text' | 'enum';
  enumOptions?: string;
  instrument?: string;
  sortOrder?: number;
  status?: 'active' | 'disabled';
}

export interface SampleTemplate {
  id: string;
  name: string;
  workshop: string;
  productModels: string[];
  sampleModel?: string;
  sampleType?: string;
  items: DetectionItem[];
  createdAt: string;
  status: 'active' | 'inactive';
  requireAudit?: boolean;
  sortOrder?: number;
}

export interface Sender {
  id: string; // 内部唯一标识
  name: string; // 姓名
  employeeId: string; // 工号
  workshop: string; // 车间
  phone?: string; // 手机号（可选）
  status: 'enabled' | 'disabled'; // 状态（启用/禁用）
}
