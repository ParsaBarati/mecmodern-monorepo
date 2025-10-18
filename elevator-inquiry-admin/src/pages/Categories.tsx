import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import api from '../services/api';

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

const Button = styled.button`
  background: #3498db;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  font-family: 'Yekan Bakh';

  &:hover {
    background: #2980b9;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const TableHeader = styled.th`
  background: #34495e;
  color: white;
  padding: 12px;
  text-align: right;
  font-weight: 600;
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background: #f8f9fa;
  }

  &:hover {
    background: #e9ecef;
  }
`;

const TableCell = styled.td`
  padding: 12px;
  border-bottom: 1px solid #dee2e6;
  text-align: right;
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

const Modal = styled.div<{ show: boolean }>`
  display: ${props => props.show ? 'flex' : 'none'};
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

const ModalFooter = styled.div`
  padding: 20px 30px;
  background: #f8f9fa;
  border-radius: 0 0 12px 12px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
`;

const FormGroup = styled.div`
  margin-bottom: 15px;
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

const ColumnsList = styled.div`
  margin-top: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 10px;
  max-height: 300px;
  overflow-y: auto;
`;

const ColumnItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  background: #f8f9fa;
  margin-bottom: 5px;
  border-radius: 4px;
  gap: 10px;
`;

const ColumnEditInput = styled.input`
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 3px;
  font-family: 'Yekan Bakh';
  flex: 1;
`;

const ColumnEditSelect = styled.select`
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 3px;
  font-family: 'Yekan Bakh';
`;

const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
`;

interface Category {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  columns: { name: string; type: string }[];
  createdAt: string;
  updatedAt: string;
}

const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [newCategoryColumns, setNewCategoryColumns] = useState<{ name: string; type: string }[]>([]);
  const [newColumnName, setNewColumnName] = useState('');
  const [newColumnType, setNewColumnType] = useState('string');
  const [editingColumnIndex, setEditingColumnIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/api/admin/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory({ ...category });
    setShowEditModal(true);
  };

  const handleAddColumn = () => {
    if (!newColumnName || !editingCategory) return;
    
    const updatedColumns = [
      ...(editingCategory.columns || []),
      { name: newColumnName, type: newColumnType }
    ];
    
    setEditingCategory({
      ...editingCategory,
      columns: updatedColumns
    });
    
    setNewColumnName('');
    setNewColumnType('string');
  };

  const handleRemoveColumn = (columnName: string) => {
    if (!editingCategory) return;
    
    const updatedColumns = editingCategory.columns.filter(col => col.name !== columnName);
    setEditingCategory({
      ...editingCategory,
      columns: updatedColumns
    });
  };

  const handleUpdateColumn = (index: number, field: 'name' | 'type', value: string) => {
    if (!editingCategory) return;
    
    const updatedColumns = [...editingCategory.columns];
    updatedColumns[index] = {
      ...updatedColumns[index],
      [field]: value
    };
    
    setEditingCategory({
      ...editingCategory,
      columns: updatedColumns
    });
  };

  const handleSaveCategory = async () => {
    if (!editingCategory) return;
    
    try {
      await api.put(`/admin/categories/${editingCategory.id}`, {
        name: editingCategory.name,
        description: editingCategory.description,
        columns: editingCategory.columns,
        isActive: editingCategory.isActive
      });
      
      alert('دسته‌بندی با موفقیت به‌روزرسانی شد');
      // Reload to refresh sidebar
      window.location.reload();
    } catch (error) {
      console.error('Error updating category:', error);
      alert('خطا در به‌روزرسانی دسته‌بندی');
    }
  };

  const handleOpenCreateModal = () => {
    setNewCategoryName('');
    setNewCategoryDescription('');
    setNewCategoryColumns([]);
    setShowCreateModal(true);
  };

  const handleAddColumnToNew = () => {
    if (!newColumnName) return;
    
    setNewCategoryColumns([
      ...newCategoryColumns,
      { name: newColumnName, type: newColumnType }
    ]);
    
    setNewColumnName('');
    setNewColumnType('string');
  };

  const handleRemoveColumnFromNew = (index: number) => {
    setNewCategoryColumns(newCategoryColumns.filter((_, i) => i !== index));
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName) {
      alert('لطفاً نام دسته‌بندی را وارد کنید');
      return;
    }

    if (newCategoryColumns.length === 0) {
      alert('لطفاً حداقل یک ستون اضافه کنید');
      return;
    }
    
    try {
      await api.post('/api/admin/categories', {
        name: newCategoryName,
        description: newCategoryDescription,
        columns: newCategoryColumns,
        isActive: true
      });
      
      alert('دسته‌بندی با موفقیت ایجاد شد');
      // Reload to refresh sidebar
      window.location.reload();
    } catch (error) {
      console.error('Error creating category:', error);
      alert('خطا در ایجاد دسته‌بندی');
    }
  };

  const handleSyncData = async () => {
    if (!window.confirm('آیا می‌خواهید داده‌های موجود را با دسته‌بندی‌های جدید همگام‌سازی کنید؟\nاین عملیات ممکن است چند ثانیه طول بکشد.')) {
      return;
    }
    
    try {
      setLoading(true);
      await api.post('/api/admin/categories/sync-data');
      alert('داده‌ها با موفقیت همگام‌سازی شدند');
      // Reload to refresh sidebar
      window.location.reload();
    } catch (error) {
      console.error('Error syncing data:', error);
      alert('خطا در همگام‌سازی داده‌ها');
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (categoryId: number, categoryName: string) => {
    if (!window.confirm(`آیا از حذف دسته‌بندی "${categoryName}" اطمینان دارید؟\n\n⚠️ توجه: تمام داده‌های این دسته‌بندی نیز حذف خواهند شد!\nاین عملیات غیرقابل بازگشت است.`)) {
      return;
    }
    
    try {
      await api.delete(`/admin/categories/${categoryId}`);
      alert('دسته‌بندی با موفقیت حذف شد');
      // Reload the page to refresh sidebar
      window.location.reload();
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('خطا در حذف دسته‌بندی');
    }
  };

  if (loading) {
    return <Container>در حال بارگذاری...</Container>;
  }

  return (
    <Container>
      <Header>
        <Title>دسته‌بندی‌های پویا</Title>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button onClick={handleSyncData} style={{ background: '#f39c12' }}>
            🔄 همگام‌سازی داده‌ها
          </Button>
          <Button onClick={handleOpenCreateModal}>+ افزودن دسته‌بندی</Button>
        </div>
      </Header>

      <Table>
        <thead>
          <tr>
            <TableHeader>نام</TableHeader>
            <TableHeader>توضیحات</TableHeader>
            <TableHeader>تعداد ستون‌ها</TableHeader>
            <TableHeader>وضعیت</TableHeader>
            <TableHeader>عملیات</TableHeader>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => (
            <TableRow key={category.id}>
              <TableCell>{category.name}</TableCell>
              <TableCell>{category.description || '-'}</TableCell>
              <TableCell>
                {category.columns?.length || 0} ستون
              </TableCell>
              <TableCell>
                {category.isActive ? 'فعال' : 'غیرفعال'}
              </TableCell>
              <TableCell>
                <ActionButton color="#28a745" onClick={() => handleEditCategory(category)}>
                  ویرایش ستون‌ها
                </ActionButton>
                <ActionButton color="#dc3545" onClick={() => handleDeleteCategory(category.id, category.name)}>
                  حذف دسته‌بندی
                </ActionButton>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>

      <Modal show={showEditModal}>
        <ModalContent>
          <ModalHeader>ویرایش دسته‌بندی: {editingCategory?.name}</ModalHeader>
          <ModalBody>
            <FormGroup>
              <Label>توضیحات:</Label>
              <Input
                value={editingCategory?.description || ''}
                onChange={(e) => setEditingCategory(prev => prev ? {...prev, description: e.target.value} : null)}
                placeholder="توضیحات دسته‌بندی"
              />
            </FormGroup>

          <FormGroup>
            <Label>ستون‌های موجود:</Label>
            <ColumnsList>
              {editingCategory?.columns?.map((col, index) => (
                <ColumnItem key={index}>
                  {editingColumnIndex === index ? (
                    <>
                      <ColumnEditInput
                        value={col.name}
                        onChange={(e) => handleUpdateColumn(index, 'name', e.target.value)}
                        placeholder="نام ستون"
                      />
                      <ColumnEditSelect
                        value={col.type}
                        onChange={(e) => handleUpdateColumn(index, 'type', e.target.value)}
                      >
                        <option value="string">متن</option>
                        <option value="number">عدد</option>
                        <option value="boolean">بله/خیر</option>
                      </ColumnEditSelect>
                      <ActionButton color="#28a745" onClick={() => setEditingColumnIndex(null)}>
                        ذخیره
                      </ActionButton>
                    </>
                  ) : (
                    <>
                      <span style={{ flex: 1 }}>{col.name} ({col.type})</span>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <ActionButton color="#17a2b8" onClick={() => setEditingColumnIndex(index)}>
                          ویرایش
                        </ActionButton>
                        <ActionButton color="#dc3545" onClick={() => handleRemoveColumn(col.name)}>
                          حذف
                        </ActionButton>
                      </div>
                    </>
                  )}
                </ColumnItem>
              ))}
            </ColumnsList>
          </FormGroup>

          <FormGroup>
            <Label>افزودن ستون جدید:</Label>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <Input
                placeholder="نام ستون (مثال: قیمت، برند، مدل)"
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                style={{ flex: 2 }}
              />
              <select
                value={newColumnType}
                onChange={(e) => setNewColumnType(e.target.value)}
                style={{ flex: 1, padding: '8px', fontFamily: 'Yekan Bakh', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="string">متن</option>
                <option value="number">عدد</option>
                <option value="boolean">بله/خیر</option>
              </select>
              <Button onClick={handleAddColumn}>➕ افزودن</Button>
            </div>
          </FormGroup>
          </ModalBody>
          <ModalFooter>
            <Button onClick={handleSaveCategory} style={{ background: '#28a745' }}>
              💾 ذخیره تغییرات
            </Button>
            <Button onClick={() => { setShowEditModal(false); setEditingCategory(null); setEditingColumnIndex(null); }} style={{ background: '#6c757d' }}>
              ✖️ انصراف
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal show={showCreateModal}>
        <ModalContent>
          <ModalHeader>افزودن دسته‌بندی جدید</ModalHeader>
          <ModalBody>
            <FormGroup>
              <Label>نام دسته‌بندی:</Label>
              <Input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="مثال: محصولات، خدمات، ..."
              />
            </FormGroup>

          <FormGroup>
            <Label>توضیحات:</Label>
            <Input
              value={newCategoryDescription}
              onChange={(e) => setNewCategoryDescription(e.target.value)}
              placeholder="توضیحات دسته‌بندی (اختیاری)"
            />
          </FormGroup>

          <FormGroup>
            <Label>ستون‌های تعریف شده:</Label>
            <ColumnsList>
              {newCategoryColumns.length === 0 ? (
                <div style={{ padding: '10px', textAlign: 'center', color: '#999' }}>
                  هیچ ستونی تعریف نشده است
                </div>
              ) : (
                newCategoryColumns.map((col, index) => (
                  <ColumnItem key={index}>
                    <span style={{ flex: 1 }}>{col.name} ({col.type})</span>
                    <ActionButton color="#dc3545" onClick={() => handleRemoveColumnFromNew(index)}>
                      حذف
                    </ActionButton>
                  </ColumnItem>
                ))
              )}
            </ColumnsList>
          </FormGroup>

          <FormGroup>
            <Label>افزودن ستون جدید:</Label>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <Input
                placeholder="نام ستون (مثال: قیمت، برند، مدل)"
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                style={{ flex: 2 }}
              />
              <select
                value={newColumnType}
                onChange={(e) => setNewColumnType(e.target.value)}
                style={{ flex: 1, padding: '8px', fontFamily: 'Yekan Bakh', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="string">متن</option>
                <option value="number">عدد</option>
                <option value="boolean">بله/خیر</option>
              </select>
              <Button onClick={handleAddColumnToNew}>➕ افزودن</Button>
            </div>
          </FormGroup>
          </ModalBody>
          <ModalFooter>
            <Button onClick={handleCreateCategory} style={{ background: '#28a745' }}>
              ✅ ایجاد دسته‌بندی
            </Button>
            <Button onClick={() => setShowCreateModal(false)} style={{ background: '#6c757d' }}>
              ✖️ انصراف
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default Categories;

