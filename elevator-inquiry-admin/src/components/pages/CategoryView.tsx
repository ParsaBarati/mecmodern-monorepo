'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import api from '../../services/api';

const Container = styled.div`
  padding: 20px;
  direction: rtl;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const Title = styled.h1`
  color: #2c3e50;
  margin: 0;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 10px;
`;

const Button = styled.button`
  background: ${props => props.color || '#3498db'};
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  font-family: 'Yekan Bakh';

  &:hover {
    opacity: 0.9;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CardsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-bottom: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled.div<{ $isExpanded: boolean }>`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
  position: relative;
  cursor: pointer;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  }
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e9ecef;
`;

const CardHeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
`;

const CardNumber = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.1rem;
`;

const CardActions = styled.div`
  display: flex;
  gap: 8px;
`;

const CardBody = styled.div<{ $isExpanded: boolean }>`
  display: ${props => props.$isExpanded ? 'flex' : 'none'};
  flex-direction: column;
  gap: 12px;
  margin-top: ${props => props.$isExpanded ? '15px' : '0'};
  animation: ${props => props.$isExpanded ? 'fadeIn 0.3s ease' : 'none'};

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const CardPreview = styled.div<{ $isExpanded: boolean }>`
  display: ${props => props.$isExpanded ? 'none' : 'flex'};
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #e9ecef;
`;

const PreviewItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
  color: #495057;
`;

const PreviewLabel = styled.span`
  font-weight: 600;
  color: #6c757d;
`;

const PreviewValue = styled.span`
  color: #212529;
  text-align: left;
  max-width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ExpandIcon = styled.div<{ $isExpanded: boolean }>`
  font-size: 1.3rem;
  transition: transform 0.3s ease;
  transform: ${props => props.$isExpanded ? 'rotate(90deg)' : 'rotate(0deg)'};
  color: #667eea;
  margin-left: 10px;
  display: flex;
  align-items: center;
  cursor: pointer;
`;

const DataRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: start;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
`;

const DataLabel = styled.div`
  font-weight: 600;
  color: #495057;
  font-size: 0.9rem;
  flex: 0 0 40%;
`;

const DataValue = styled.div`
  color: #212529;
  font-size: 0.9rem;
  flex: 1;
  text-align: left;
  word-break: break-word;
`;

const ExpandCollapseAll = styled.div`
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: flex-start;
`;

const SmallButton = styled.button`
  background: #e9ecef;
  color: #495057;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-family: 'Yekan Bakh';
  font-weight: 500;
  transition: all 0.3s;
  font-size: 0.9rem;

  &:hover {
    background: #667eea;
    color: white;
  }
`;

const ActionButton = styled.button`
  background: ${props => props.color || '#6c757d'};
  color: white;
  border: none;
  padding: 5px 10px;
  border-radius: 3px;
  cursor: pointer;
  margin-left: 5px;
  font-family: 'Yekan Bakh';
  font-size: 12px;

  &:hover {
    opacity: 0.8;
  }
`;

const Modal = styled.div<{ $show: boolean }>`
  display: ${props => props.$show ? 'flex' : 'none'};
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  padding: 0;
  border-radius: 12px;
  max-width: 700px;
  width: 90%;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
`;

const ModalHeader = styled.h2`
  margin: 0;
  padding: 20px 30px;
  color: white;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px 12px 0 0;
  font-size: 1.3rem;
`;

const ModalBody = styled.div`
  padding: 30px;
  overflow-y: auto;
  flex: 1;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
`;

const FormGroup = styled.div`
  margin-bottom: 0;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #495057;
  font-size: 0.9rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 12px;
  border: 2px solid #e9ecef;
  border-radius: 6px;
  font-family: 'Yekan Bakh';
  font-size: 0.95rem;
  transition: border-color 0.3s;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 10px 12px;
  border: 2px solid #e9ecef;
  border-radius: 6px;
  font-family: 'Yekan Bakh';
  font-size: 0.95rem;
  transition: border-color 0.3s;
  background: white;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const ModalFooter = styled.div`
  padding: 20px 30px;
  background: #f8f9fa;
  border-radius: 0 0 12px 12px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
`;

const FileInput = styled.input`
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: 'Yekan Bakh';
`;

const BackButton = styled.button`
  background: #6c757d;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 5px;
  cursor: pointer;
  font-family: 'Yekan Bakh';
  margin-bottom: 20px;

  &:hover {
    background: #5a6268;
  }
`;

interface Column {
  name: string;
  type: string;
  options?: string[];
}

interface Category {
  id: number;
  name: string;
  description: string;
  columns: Column[];
  displaySection?: string;
}

interface Row {
  id: number;
  data: Record<string, any>;
  defaultPriority?: number | null;
  defaultModel?: string | null;
}

interface CategoryViewProps {
  categoryId: string;
}

const CategoryView: React.FC<CategoryViewProps> = ({ categoryId }) => {
  const router = useRouter();
  const [category, setCategory] = useState<Category | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingRow, setEditingRow] = useState<Row | null>(null);
  const [newRowData, setNewRowData] = useState<Record<string, any>>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (categoryId) {
      fetchCategory();
      fetchRows();
    }
  }, [categoryId]);

  const fetchCategory = async () => {
    try {
      const response = await api.get(`/admin/categories/${categoryId}`);
      setCategory(response.data);
    } catch (error) {
      console.error('Error fetching category:', error);
    }
  };

  const fetchRows = async () => {
    try {
      const response = await api.get(`/admin/categories/${categoryId}/rows`);
      setRows(response.data);
    } catch (error) {
      console.error('Error fetching rows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRow = async () => {
    try {
      await api.post(`/admin/categories/${categoryId}/rows`, newRowData);
      setShowAddModal(false);
      setNewRowData({});
      fetchRows();
      alert('ردیف با موفقیت اضافه شد');
    } catch (error) {
      console.error('Error adding row:', error);
      alert('خطا در افزودن ردیف');
    }
  };

  const handleEditRow = (row: Row) => {
    setEditingRow(row);
    setShowEditModal(true);
  };

  const handleUpdateRow = async () => {
    if (!editingRow) return;

    try {
      await api.put(`/admin/categories/${categoryId}/rows/${editingRow.id}`, { 
        data: editingRow.data,
        defaultPriority: editingRow.defaultPriority,
        defaultModel: editingRow.defaultModel,
      });
      setShowEditModal(false);
      setEditingRow(null);
      fetchRows();
      alert('ردیف با موفقیت به‌روزرسانی شد');
    } catch (error) {
      console.error('Error updating row:', error);
      alert('خطا در به‌روزرسانی ردیف');
    }
  };

  const handleDeleteRow = async (rowId: number) => {
    if (!window.confirm('آیا از حذف این ردیف اطمینان دارید؟')) {
      return;
    }

    try {
      await api.delete(`/admin/categories/${categoryId}/rows/${rowId}`);
      fetchRows();
      alert('ردیف با موفقیت حذف شد');
    } catch (error) {
      console.error('Error deleting row:', error);
      alert('خطا در حذف ردیف');
    }
  };

  const handleDeleteAll = async () => {
    if (rows.length === 0) {
      alert('هیچ ردیفی برای حذف وجود ندارد');
      return;
    }

    const confirmMessage = `آیا از حذف همه ${rows.length} ردیف اطمینان دارید؟\n\n⚠️ این عملیات قابل بازگشت نیست!`;
    if (!window.confirm(confirmMessage)) {
      return;
    }

    // Double confirmation for safety
    const doubleConfirm = window.confirm('⚠️ تأیید نهایی: آیا واقعاً می‌خواهید همه داده‌ها را حذف کنید؟');
    if (!doubleConfirm) {
      return;
    }

    try {
      await api.delete(`/admin/categories/${categoryId}/rows`);
      fetchRows();
      alert('همه ردیف‌ها با موفقیت حذف شدند');
    } catch (error) {
      console.error('Error deleting all rows:', error);
      alert('خطا در حذف همه ردیف‌ها');
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get(`/admin/categories/${categoryId}/export`, {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${category?.name || 'category'}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting:', error);
      alert('خطا در دریافت فایل');
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      alert('لطفاً یک فایل انتخاب کنید');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      await api.post(`/admin/categories/${categoryId}/import`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setShowImportModal(false);
      setSelectedFile(null);
      fetchRows();
      alert('فایل با موفقیت وارد شد');
    } catch (error) {
      console.error('Error importing:', error);
      alert('خطا در وارد کردن فایل');
    }
  };

  const toggleCard = (rowId: number) => {
    const newExpanded = new Set(expandedCards);
    if (newExpanded.has(rowId)) {
      newExpanded.delete(rowId);
    } else {
      newExpanded.add(rowId);
    }
    setExpandedCards(newExpanded);
  };

  const expandAll = () => {
    setExpandedCards(new Set(rows.map(row => row.id)));
  };

  const collapseAll = () => {
    setExpandedCards(new Set());
  };

  const getPreviewFields = (row: Row) => {
    // Show first 3 fields as preview
    return category?.columns.slice(0, 3).map(col => ({
      label: col.name,
      value: row.data[col.name]
    })) || [];
  };

  if (loading) {
    return <Container>در حال بارگذاری...</Container>;
  }

  if (!category) {
    return <Container>دسته‌بندی یافت نشد</Container>;
  }

  return (
    <Container>
      <BackButton onClick={() => router.push('/admin/categories')}>← بازگشت</BackButton>
      
      <Header>
        <Title>{category.name}</Title>
        <ButtonGroup>
          <Button color="#28a745" onClick={handleExport}>
            📥 دریافت Excel
          </Button>
          <Button color="#17a2b8" onClick={() => setShowImportModal(true)}>
            📤 بارگذاری Excel
          </Button>
          <Button onClick={() => setShowAddModal(true)}>
            + افزودن ردیف
          </Button>
          <Button color="#dc3545" onClick={handleDeleteAll} disabled={rows.length === 0}>
            🗑️ حذف همه ({rows.length})
          </Button>
        </ButtonGroup>
      </Header>

      {category.description && (
        <p style={{ color: '#666', marginBottom: '20px' }}>{category.description}</p>
      )}

      {rows.length > 0 && (
        <ExpandCollapseAll>
          <SmallButton onClick={expandAll}>📂 باز کردن همه</SmallButton>
          <SmallButton onClick={collapseAll}>📁 بستن همه</SmallButton>
        </ExpandCollapseAll>
      )}

      <CardsContainer>
        {rows.map((row, index) => {
          const isExpanded = expandedCards.has(row.id);
          const previewFields = getPreviewFields(row);
          
          return (
            <Card key={row.id} $isExpanded={isExpanded}>
              <CardHeader>
                <CardHeaderLeft onClick={() => toggleCard(row.id)}>
                  <CardNumber>{index + 1}</CardNumber>
                  <ExpandIcon $isExpanded={isExpanded}>
                    ◀️
                  </ExpandIcon>
                </CardHeaderLeft>
                <CardActions onClick={(e) => e.stopPropagation()}>
                  <ActionButton color="#17a2b8" onClick={() => handleEditRow(row)}>
                    ✏️ ویرایش
                  </ActionButton>
                  <ActionButton color="#dc3545" onClick={() => handleDeleteRow(row.id)}>
                    🗑️ حذف
                  </ActionButton>
                </CardActions>
              </CardHeader>

              {!isExpanded && (
                <CardPreview $isExpanded={isExpanded} onClick={() => toggleCard(row.id)}>
                  {previewFields.map((field) => (
                    <PreviewItem key={field.label}>
                      <PreviewLabel>{field.label}:</PreviewLabel>
                      <PreviewValue>
                        {field.value !== undefined && field.value !== null
                          ? String(field.value)
                          : '-'}
                      </PreviewValue>
                    </PreviewItem>
                  ))}
                  <div style={{ textAlign: 'center', color: '#667eea', fontSize: '0.85rem', marginTop: '5px' }}>
                    کلیک برای مشاهده جزئیات بیشتر
                  </div>
                </CardPreview>
              )}

              <CardBody $isExpanded={isExpanded}>
                {category.columns.map((col) => (
                  <DataRow key={col.name}>
                    <DataLabel>{col.name}:</DataLabel>
                    <DataValue>
                      {row.data[col.name] !== undefined && row.data[col.name] !== null
                        ? String(row.data[col.name])
                        : '-'}
                    </DataValue>
                  </DataRow>
                ))}
              </CardBody>
            </Card>
          );
        })}
      </CardsContainer>

      {rows.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999', background: 'white', borderRadius: '12px' }}>
          هیچ داده‌ای وجود ندارد. برای شروع یک ردیف اضافه کنید.
        </div>
      )}

      {/* Add Modal */}
      <Modal $show={showAddModal}>
        <ModalContent>
          <ModalHeader>افزودن ردیف جدید به {category?.name}</ModalHeader>
          <ModalBody>
            <FormGrid>
              {category.columns.map((col) => (
                <FormGroup key={col.name}>
                  <Label>{col.name}:</Label>
                  {col.type === 'select' && col.options ? (
                    <Select
                      value={newRowData[col.name] || ''}
                      onChange={(e) =>
                        setNewRowData({ ...newRowData, [col.name]: e.target.value })
                      }
                    >
                      <option value="">انتخاب کنید...</option>
                      {col.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      type={col.type === 'number' ? 'number' : 'text'}
                      value={newRowData[col.name] || ''}
                      onChange={(e) =>
                        setNewRowData({ ...newRowData, [col.name]: e.target.value })
                      }
                      placeholder={`وارد کنید ${col.name}`}
                    />
                  )}
                </FormGroup>
              ))}
            </FormGrid>
          </ModalBody>
          <ModalFooter>
            <Button color="#28a745" onClick={handleAddRow}>
              ✅ افزودن
            </Button>
            <Button color="#6c757d" onClick={() => { setShowAddModal(false); setNewRowData({}); }}>
              ✖️ انصراف
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Edit Modal */}
      <Modal $show={showEditModal}>
        <ModalContent>
          <ModalHeader>ویرایش ردیف در {category?.name}</ModalHeader>
          <ModalBody>
            <FormGrid>
              {editingRow && category.columns.map((col) => (
                <FormGroup key={col.name}>
                  <Label>{col.name}:</Label>
                  {col.type === 'select' && col.options ? (
                    <Select
                      value={editingRow.data[col.name] || ''}
                      onChange={(e) =>
                        setEditingRow({
                          ...editingRow,
                          data: { ...editingRow.data, [col.name]: e.target.value },
                        })
                      }
                    >
                      <option value="">انتخاب کنید...</option>
                      {col.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      type={col.type === 'number' ? 'number' : 'text'}
                      value={editingRow.data[col.name] || ''}
                      onChange={(e) =>
                        setEditingRow({
                          ...editingRow,
                          data: { ...editingRow.data, [col.name]: e.target.value },
                        })
                      }
                      placeholder={`وارد کنید ${col.name}`}
                    />
                  )}
                </FormGroup>
              ))}
              
              {/* Default Priority Selection */}
              <FormGroup>
                <Label>پیش‌فرض (اولویت):</Label>
                <Select
                  value={editingRow?.defaultPriority || ''}
                  onChange={(e) =>
                    setEditingRow({
                      ...editingRow!,
                      defaultPriority: e.target.value ? parseInt(e.target.value) : null,
                    })
                  }
                >
                  <option value="">بدون پیش‌فرض</option>
                  <option value="1">پیش‌فرض 1</option>
                  <option value="2">پیش‌فرض 2</option>
                  <option value="3">پیش‌فرض 3</option>
                </Select>
              </FormGroup>

              {/* Default Model for Rail Category */}
              {category?.displaySection === 'rails' && (
                <FormGroup>
                  <Label>مدل (برای ریل):</Label>
                  <Select
                    value={editingRow?.defaultModel || ''}
                    onChange={(e) =>
                      setEditingRow({
                        ...editingRow!,
                        defaultModel: e.target.value || null,
                      })
                    }
                  >
                    <option value="">بدون مدل</option>
                    <option value="T5T9">T5T9</option>
                    <option value="T5T16">T5T16</option>
                    <option value="T9T16">T9T16</option>
                  </Select>
                  <div style={{ fontSize: '0.85rem', color: '#6c757d', marginTop: '5px' }}>
                    برای دسته‌بندی ریل، می‌توانید برای هر مدل سه پیش‌فرض انتخاب کنید
                  </div>
                </FormGroup>
              )}
            </FormGrid>
          </ModalBody>
          <ModalFooter>
            <Button color="#28a745" onClick={handleUpdateRow}>
              💾 ذخیره
            </Button>
            <Button color="#6c757d" onClick={() => { setShowEditModal(false); setEditingRow(null); }}>
              ✖️ انصراف
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Import Modal */}
      <Modal $show={showImportModal}>
        <ModalContent>
          <ModalHeader>بارگذاری فایل Excel برای {category?.name}</ModalHeader>
          <ModalBody>
            <FormGroup>
              <Label>انتخاب فایل:</Label>
              <FileInput
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
              {selectedFile && (
                <div style={{ marginTop: '10px', padding: '10px', background: '#e7f3ff', borderRadius: '6px', color: '#0066cc' }}>
                  📄 {selectedFile.name}
                </div>
              )}
            </FormGroup>
          </ModalBody>
          <ModalFooter>
            <Button color="#28a745" onClick={handleImport} disabled={!selectedFile}>
              📤 بارگذاری
            </Button>
            <Button color="#6c757d" onClick={() => { setShowImportModal(false); setSelectedFile(null); }}>
              ✖️ انصراف
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default CategoryView;

