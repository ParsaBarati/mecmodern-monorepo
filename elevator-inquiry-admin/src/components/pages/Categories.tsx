'use client';

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import api from '../../services/api';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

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
  transition: background-color 0.2s;
  
  &:hover {
    background: #e9ecef;
  }
`;

const DragHandle = styled.div`
  cursor: grab;
  padding: 4px 8px;
  color: #6c757d;
  font-size: 1.2rem;
  user-select: none;
  
  &:active {
    cursor: grabbing;
  }
  
  &:hover {
    color: #495057;
  }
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

interface Column {
  name: string;
  type: string;
  options?: string[];
}

interface Category {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  columns: Column[];
  displaySection?: string;
  createdAt: string;
  updatedAt: string;
}

// Sortable Column Item Component
interface SortableColumnItemProps {
  col: Column;
  index: number;
  editingColumnIndex: number | null;
  editingColumnOptions: string;
  onStartEdit: (index: number, column: Column) => void;
  onSaveEdit: (index: number) => void;
  onCancelEdit: () => void;
  onUpdateColumn: (index: number, field: 'name' | 'type', value: string) => void;
  onRemoveColumn: (columnName: string) => void;
  onUpdateOptions: (value: string) => void;
}

const SortableColumnItem: React.FC<SortableColumnItemProps> = ({
  col,
  index,
  editingColumnIndex,
  editingColumnOptions,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onUpdateColumn,
  onRemoveColumn,
  onUpdateOptions,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `column-${index}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <ColumnItem ref={setNodeRef} style={style}>
      {editingColumnIndex === index ? (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <DragHandle {...attributes} {...listeners}>
              ⋮⋮
            </DragHandle>
            <ColumnEditInput
              value={col.name}
              onChange={(e) => onUpdateColumn(index, 'name', e.target.value)}
              placeholder="نام ستون"
            />
            <ColumnEditSelect
              value={col.type}
              onChange={(e) => onUpdateColumn(index, 'type', e.target.value)}
            >
              <option value="string">متن</option>
              <option value="number">عدد</option>
              <option value="boolean">بله/خیر</option>
              <option value="select">لیست انتخابی</option>
            </ColumnEditSelect>
            <ActionButton color="#28a745" onClick={() => onSaveEdit(index)}>
              ذخیره
            </ActionButton>
            <ActionButton color="#6c757d" onClick={onCancelEdit}>
              ✖️
            </ActionButton>
          </div>
          {col.type === 'select' && (
            <div style={{ marginRight: '40px' }}>
              <Label style={{ fontSize: '0.8rem', marginBottom: '5px' }}>
                گزینه‌های لیست انتخابی (با کاما , جدا کنید):
              </Label>
              <ColumnEditInput
                value={editingColumnOptions}
                onChange={(e) => onUpdateOptions(e.target.value)}
                placeholder="مثال: گزینه اول, گزینه دوم, گزینه سوم"
                style={{ width: '100%' }}
              />
            </div>
          )}
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
            <DragHandle {...attributes} {...listeners}>
              ⋮⋮
            </DragHandle>
            <span style={{ flex: 1 }}>
              {col.name} ({col.type})
              {col.type === 'select' && col.options && (
                <span style={{ fontSize: '0.8rem', color: '#666', display: 'block', marginTop: '3px' }}>
                  گزینه‌ها: {col.options.join(', ')}
                </span>
              )}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '5px' }}>
            <ActionButton color="#17a2b8" onClick={() => onStartEdit(index, col)}>
              ویرایش
            </ActionButton>
            <ActionButton color="#dc3545" onClick={() => onRemoveColumn(col.name)}>
              حذف
            </ActionButton>
          </div>
        </>
      )}
    </ColumnItem>
  );
};

const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [newCategoryDisplaySection, setNewCategoryDisplaySection] = useState('');
  const [newCategoryColumns, setNewCategoryColumns] = useState<Column[]>([]);
  const [newColumnName, setNewColumnName] = useState('');
  const [newColumnType, setNewColumnType] = useState('string');
  const [newColumnOptions, setNewColumnOptions] = useState<string>('');
  const [editingColumnIndex, setEditingColumnIndex] = useState<number | null>(null);
  const [editingColumnOptions, setEditingColumnOptions] = useState<string>('');

  // Setup sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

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
    
    const newColumn: Column = {
      name: newColumnName,
      type: newColumnType
    };
    
    // اگر نوع select است، options را اضافه کن
    if (newColumnType === 'select' && newColumnOptions.trim()) {
      newColumn.options = newColumnOptions.split(',').map(opt => opt.trim()).filter(opt => opt);
    }
    
    const updatedColumns = [
      ...(editingCategory.columns || []),
      newColumn
    ];
    
    setEditingCategory({
      ...editingCategory,
      columns: updatedColumns
    });
    
    setNewColumnName('');
    setNewColumnType('string');
    setNewColumnOptions('');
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
    
    // اگر type تغییر کرد و به select تبدیل شد، options خالی بگذار
    if (field === 'type' && value !== 'select') {
      delete updatedColumns[index].options;
    }
    
    setEditingCategory({
      ...editingCategory,
      columns: updatedColumns
    });
  };

  const handleSaveEditingColumn = (index: number) => {
    if (!editingCategory) return;
    
    const updatedColumns = [...editingCategory.columns];
    const currentColumn = updatedColumns[index];
    
    // اگر نوع select است و options وارد شده، آن را parse و ذخیره کن
    if (currentColumn.type === 'select' && editingColumnOptions.trim()) {
      updatedColumns[index] = {
        ...currentColumn,
        options: editingColumnOptions.split(',').map(opt => opt.trim()).filter(opt => opt)
      };
    }
    
    setEditingCategory({
      ...editingCategory,
      columns: updatedColumns
    });
    
    setEditingColumnIndex(null);
    setEditingColumnOptions('');
  };

  const handleStartEditColumn = (index: number, column: Column) => {
    setEditingColumnIndex(index);
    // اگر ستون از نوع select است، options آن را در state قرار بده
    if (column.type === 'select' && column.options) {
      setEditingColumnOptions(column.options.join(', '));
    } else {
      setEditingColumnOptions('');
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id && editingCategory) {
      const activeIndex = parseInt(active.id.toString().split('-')[1]);
      const overIndex = parseInt(over.id.toString().split('-')[1]);

      const newColumns = arrayMove(editingCategory.columns, activeIndex, overIndex);
      
      setEditingCategory({
        ...editingCategory,
        columns: newColumns
      });
    }
  };

  const handleSaveCategory = async () => {
    if (!editingCategory) return;
    
    try {
      await api.put(`/admin/categories/${editingCategory.id}`, {
        name: editingCategory.name,
        description: editingCategory.description,
        displaySection: editingCategory.displaySection || null,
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
    setNewCategoryDisplaySection('');
    setNewCategoryColumns([]);
    setShowCreateModal(true);
  };

  const handleAddColumnToNew = () => {
    if (!newColumnName) return;
    
    const newColumn: Column = {
      name: newColumnName,
      type: newColumnType
    };
    
    // اگر نوع select است، options را اضافه کن
    if (newColumnType === 'select' && newColumnOptions.trim()) {
      newColumn.options = newColumnOptions.split(',').map(opt => opt.trim()).filter(opt => opt);
    }
    
    setNewCategoryColumns([
      ...newCategoryColumns,
      newColumn
    ]);
    
    setNewColumnName('');
    setNewColumnType('string');
    setNewColumnOptions('');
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
        displaySection: newCategoryDisplaySection || null,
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

      <Modal $show={showEditModal}>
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
              <Label>بخش نمایش در صفحه کاربر:</Label>
              <select
                value={editingCategory?.displaySection || ''}
                onChange={(e) => setEditingCategory(prev => prev ? {...prev, displaySection: e.target.value} : null)}
                style={{ 
                  width: '100%', 
                  padding: '10px', 
                  fontFamily: 'Yekan Bakh', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px' 
                }}
              >
                <option value="">نمایش نداده نشود</option>
                <option value="door_rail">درب و ریل (عمومی)</option>
                <option value="rails">ریل</option>
                <option value="doors">درب طبقات</option>
                <option value="accessories">متعلقات</option>
                <option value="mechanical">مکانیک کاری</option>
                <option value="installation">نصب و راه‌اندازی</option>
                <option value="bicycle_cables">سیم بکسل</option>
                <option value="cabin_doors">درب کابین</option>
              </select>
              <div style={{ fontSize: '0.75rem', color: '#999', marginTop: '5px' }}>
                💡 تعیین کنید این دسته‌بندی در کدام بخش صفحه کاربر نمایش داده شود
              </div>
            </FormGroup>

          <FormGroup>
            <Label>ستون‌های موجود (می‌توانید با کشیدن ⋮⋮ ترتیب را تغییر دهید):</Label>
            <ColumnsList>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={editingCategory?.columns?.map((_, index) => `column-${index}`) || []}
                  strategy={verticalListSortingStrategy}
                >
                  {editingCategory?.columns?.map((col, index) => (
                    <SortableColumnItem
                      key={`column-${index}`}
                      col={col}
                      index={index}
                      editingColumnIndex={editingColumnIndex}
                      editingColumnOptions={editingColumnOptions}
                      onStartEdit={handleStartEditColumn}
                      onSaveEdit={handleSaveEditingColumn}
                      onCancelEdit={() => { setEditingColumnIndex(null); setEditingColumnOptions(''); }}
                      onUpdateColumn={handleUpdateColumn}
                      onRemoveColumn={handleRemoveColumn}
                      onUpdateOptions={setEditingColumnOptions}
                    />
                  ))}
                </SortableContext>
              </DndContext>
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
                <option value="select">لیست انتخابی</option>
              </select>
              <Button onClick={handleAddColumn}>➕ افزودن</Button>
            </div>
            {newColumnType === 'select' && (
              <div style={{ marginTop: '10px' }}>
                <Label style={{ fontSize: '0.85rem', color: '#666' }}>
                  گزینه‌های لیست انتخابی (با کاما , جدا کنید):
                </Label>
                <Input
                  placeholder="مثال: گزینه اول, گزینه دوم, گزینه سوم"
                  value={newColumnOptions}
                  onChange={(e) => setNewColumnOptions(e.target.value)}
                  style={{ marginTop: '5px' }}
                />
                <div style={{ fontSize: '0.75rem', color: '#999', marginTop: '5px' }}>
                  💡 مثال: تهران, اصفهان, شیراز
                </div>
              </div>
            )}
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

      <Modal $show={showCreateModal}>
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
            <Label>بخش نمایش در صفحه کاربر:</Label>
            <select
              value={newCategoryDisplaySection}
              onChange={(e) => setNewCategoryDisplaySection(e.target.value)}
              style={{ 
                width: '100%', 
                padding: '10px', 
                fontFamily: 'Yekan Bakh', 
                border: '1px solid #ddd', 
                borderRadius: '4px' 
              }}
            >
              <option value="">نمایش نداده نشود</option>
              <option value="door_rail">درب و ریل (عمومی)</option>
              <option value="rails">ریل</option>
              <option value="doors">درب طبقات</option>
              <option value="accessories">متعلقات</option>
              <option value="mechanical">مکانیک کاری</option>
              <option value="installation">نصب و راه‌اندازی</option>
              <option value="bicycle_cables">سیم بکسل</option>
              <option value="cabin_doors">درب کابین</option>
            </select>
            <div style={{ fontSize: '0.75rem', color: '#999', marginTop: '5px' }}>
              💡 تعیین کنید این دسته‌بندی در کدام بخش صفحه کاربر نمایش داده شود
            </div>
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
                    <span style={{ flex: 1 }}>
                      {col.name} ({col.type})
                      {col.type === 'select' && col.options && (
                        <span style={{ fontSize: '0.8rem', color: '#666', display: 'block', marginTop: '3px' }}>
                          گزینه‌ها: {col.options.join(', ')}
                        </span>
                      )}
                    </span>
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
                <option value="select">لیست انتخابی</option>
              </select>
              <Button onClick={handleAddColumnToNew}>➕ افزودن</Button>
            </div>
            {newColumnType === 'select' && (
              <div style={{ marginTop: '10px' }}>
                <Label style={{ fontSize: '0.85rem', color: '#666' }}>
                  گزینه‌های لیست انتخابی (با کاما , جدا کنید):
                </Label>
                <Input
                  placeholder="مثال: گزینه اول, گزینه دوم, گزینه سوم"
                  value={newColumnOptions}
                  onChange={(e) => setNewColumnOptions(e.target.value)}
                  style={{ marginTop: '5px' }}
                />
                <div style={{ fontSize: '0.75rem', color: '#999', marginTop: '5px' }}>
                  💡 مثال: تهران, اصفهان, شیراز
                </div>
              </div>
            )}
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

