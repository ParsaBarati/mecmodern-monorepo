'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Chip,
  Alert,
  Stack,
  FormHelperText,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';
import api from '../../services/api';

interface Component {
  id?: number;
  name: string;
  label: string;
  unit?: string;
  description?: string;
  sourceType: 'userInput' | 'formula' | 'category';
  sourceConfig?: {
    formulaId?: number;
    categoryId?: number;
    fieldName?: string;
    field?: string;
  };
  usageType: 'display' | 'formula' | 'both';
  displaySection?: string;
  displayFormat?: string;
  isActive: boolean;
  priority: number;
}

interface Formula {
  id: number;
  name: string;
}

interface Category {
  id: number;
  name: string;
  columns?: Array<{ name: string; type: string }>;
}

const displaySections = [
  { value: 'building_info', label: 'اطلاعات ساختمان' },
  { value: 'mechanical', label: 'قطعات مکانیکی' },
  { value: 'accessories', label: 'تجهیزات' },
  { value: 'door_rail', label: 'در و ریل' },
  { value: 'installation', label: 'نصب و راه‌اندازی' },
  { value: 'summary', label: 'خلاصه' },
];

export default function Components() {
  const [components, setComponents] = useState<Component[]>([]);
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingComponent, setEditingComponent] = useState<Component | null>(null);
  const [componentForm, setComponentForm] = useState<Component>({
    name: '',
    label: '',
    unit: '',
    description: '',
    sourceType: 'userInput',
    sourceConfig: {},
    usageType: 'both',
    displaySection: '',
    displayFormat: '{value} {unit}',
    isActive: true,
    priority: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [componentsRes, formulasRes, categoriesRes] = await Promise.all([
        api.get('/api/admin/components'),
        api.get('/api/admin/formulas'),
        api.get('/api/admin/categories'),
      ]);
      
      setComponents(componentsRes.data.data || componentsRes.data);
      setFormulas(formulasRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در بارگذاری اطلاعات');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (component?: Component) => {
    if (component) {
      setEditingComponent(component);
      setComponentForm(component);
    } else {
      setEditingComponent(null);
      setComponentForm({
        name: '',
        label: '',
        unit: '',
        description: '',
        sourceType: 'userInput',
        sourceConfig: {},
        usageType: 'both',
        displaySection: '',
        displayFormat: '{value} {unit}',
        isActive: true,
        priority: 0,
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingComponent(null);
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');
    try {
      if (editingComponent) {
        await api.put(`/api/admin/components/${editingComponent.id}`, componentForm);
        setSuccess('مولفه با موفقیت به‌روزرسانی شد');
      } else {
        await api.post('/api/admin/components', componentForm);
        setSuccess('مولفه با موفقیت ایجاد شد');
      }
      handleCloseDialog();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در ذخیره مولفه');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('آیا از حذف این مولفه اطمینان دارید؟')) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.delete(`/api/admin/components/${id}`);
      setSuccess('مولفه با موفقیت حذف شد');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در حذف مولفه');
    }
  };

  const getSourceTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      userInput: 'ورودی کاربر',
      formula: 'فرمول محاسباتی',
      category: 'دسته‌بندی پایگاه‌داده',
    };
    return labels[type] || type;
  };

  const getUsageTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      display: 'فقط نمایش',
      formula: 'فقط فرمول',
      both: 'نمایش و فرمول',
    };
    return labels[type] || type;
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CategoryIcon sx={{ fontSize: 40 }} />
          <Typography variant="h4">مدیریت مولفه‌ها</Typography>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Paper sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">مولفه‌ها ({components.length})</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
            افزودن مولفه جدید
          </Button>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>نام فارسی</TableCell>
                <TableCell>نام انگلیسی</TableCell>
                <TableCell>واحد</TableCell>
                <TableCell>منبع</TableCell>
                <TableCell>کاربرد</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>اولویت</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    در حال بارگذاری...
                  </TableCell>
                </TableRow>
              ) : components.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    مولفه‌ای یافت نشد
                  </TableCell>
                </TableRow>
              ) : (
                components.map((component) => (
                  <TableRow key={component.id}>
                    <TableCell>
                      <strong>{component.label}</strong>
                    </TableCell>
                    <TableCell>
                      <code style={{ fontSize: '0.85em', color: '#666' }}>{component.name}</code>
                    </TableCell>
                    <TableCell>{component.unit || '-'}</TableCell>
                    <TableCell>
                      <Chip label={getSourceTypeLabel(component.sourceType)} size="small" color="primary" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Chip label={getUsageTypeLabel(component.usageType)} size="small" color="secondary" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Chip label={component.isActive ? 'فعال' : 'غیرفعال'} color={component.isActive ? 'success' : 'default'} size="small" />
                    </TableCell>
                    <TableCell>{component.priority}</TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => handleOpenDialog(component)} color="primary">
                        <EditIcon />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDelete(component.id!)} color="error">
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Component Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editingComponent ? 'ویرایش مولفه' : 'افزودن مولفه جدید'}</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="نام مولفه (فارسی)"
              value={componentForm.label}
              onChange={(e) => {
                const label = e.target.value;
                setComponentForm({ 
                  ...componentForm, 
                  label: label,
                  // Auto-generate name from label if creating new component
                  name: editingComponent ? componentForm.name : `field_${Date.now()}`
                });
              }}
              required
              helperText="نام فارسی برای نمایش (مثال: تعداد براکت کابین)"
              placeholder="تعداد براکت کابین"
            />

            <TextField
              fullWidth
              label="نام فنی (انگلیسی) - اختیاری"
              value={componentForm.name}
              onChange={(e) => setComponentForm({ ...componentForm, name: e.target.value })}
              helperText="در صورت خالی گذاشتن، به صورت خودکار ساخته می‌شود"
              placeholder="bracketCabinQuantity"
              disabled={!editingComponent}
            />

            <TextField
              fullWidth
              label="واحد"
              value={componentForm.unit}
              onChange={(e) => setComponentForm({ ...componentForm, unit: e.target.value })}
              helperText="واحد اندازه‌گیری (مثال: متر، عدد، کیلوگرم)"
              placeholder="متر"
            />

            <TextField
              fullWidth
              label="توضیحات"
              value={componentForm.description}
              onChange={(e) => setComponentForm({ ...componentForm, description: e.target.value })}
              multiline
              rows={2}
            />

            <FormControl fullWidth>
              <InputLabel>نوع منبع</InputLabel>
              <Select
                value={componentForm.sourceType}
                onChange={(e) =>
                  setComponentForm({
                    ...componentForm,
                    sourceType: e.target.value as any,
                    sourceConfig: {},
                  })
                }
                label="نوع منبع"
              >
                <MenuItem value="userInput">ورودی کاربر (از فرم)</MenuItem>
                <MenuItem value="formula">فرمول محاسباتی</MenuItem>
                <MenuItem value="category">دسته‌بندی (از پایگاه‌داده)</MenuItem>
              </Select>
              <FormHelperText>منبع داده برای این مولفه</FormHelperText>
            </FormControl>

            {componentForm.sourceType === 'userInput' && (
              <TextField
                fullWidth
                label="نام فیلد در فرم"
                value={componentForm.sourceConfig?.fieldName || ''}
                onChange={(e) =>
                  setComponentForm({
                    ...componentForm,
                    sourceConfig: { ...componentForm.sourceConfig, fieldName: e.target.value },
                  })
                }
                helperText="نام فیلد در فرم کاربر"
                placeholder="floors"
              />
            )}

            {componentForm.sourceType === 'formula' && (
              <FormControl fullWidth>
                <InputLabel>فرمول</InputLabel>
                <Select
                  value={componentForm.sourceConfig?.formulaId || ''}
                  onChange={(e) =>
                    setComponentForm({
                      ...componentForm,
                      sourceConfig: { ...componentForm.sourceConfig, formulaId: Number(e.target.value) },
                    })
                  }
                  label="فرمول"
                >
                  {formulas.map((formula) => (
                    <MenuItem key={formula.id} value={formula.id}>
                      {formula.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>فرمولی که مقدار این مولفه را محاسبه می‌کند</FormHelperText>
              </FormControl>
            )}

            {componentForm.sourceType === 'category' && (
              <>
                <FormControl fullWidth>
                  <InputLabel>دسته‌بندی</InputLabel>
                  <Select
                    value={componentForm.sourceConfig?.categoryId || ''}
                    onChange={(e) =>
                      setComponentForm({
                        ...componentForm,
                        sourceConfig: { ...componentForm.sourceConfig, categoryId: Number(e.target.value) },
                      })
                    }
                    label="دسته‌بندی"
                  >
                    {categories.map((cat) => (
                      <MenuItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  fullWidth
                  label="نام فیلد"
                  value={componentForm.sourceConfig?.field || ''}
                  onChange={(e) =>
                    setComponentForm({
                      ...componentForm,
                      sourceConfig: { ...componentForm.sourceConfig, field: e.target.value },
                    })
                  }
                  helperText="نام ستون در دسته‌بندی"
                />
              </>
            )}

            <FormControl fullWidth>
              <InputLabel>نوع کاربرد</InputLabel>
              <Select
                value={componentForm.usageType}
                onChange={(e) => setComponentForm({ ...componentForm, usageType: e.target.value as any })}
                label="نوع کاربرد"
              >
                <MenuItem value="display">فقط نمایش به کاربر</MenuItem>
                <MenuItem value="formula">فقط استفاده در فرمول‌ها</MenuItem>
                <MenuItem value="both">نمایش و استفاده در فرمول‌ها</MenuItem>
              </Select>
              <FormHelperText>نحوه استفاده از این مولفه</FormHelperText>
            </FormControl>

            {(componentForm.usageType === 'display' || componentForm.usageType === 'both') && (
              <>
                <FormControl fullWidth>
                  <InputLabel>بخش نمایش</InputLabel>
                  <Select
                    value={componentForm.displaySection || ''}
                    onChange={(e) => setComponentForm({ ...componentForm, displaySection: e.target.value })}
                    label="بخش نمایش"
                  >
                    {displaySections.map((section) => (
                      <MenuItem key={section.value} value={section.value}>
                        {section.label}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>بخشی که مقدار در آن نمایش داده می‌شود</FormHelperText>
                </FormControl>

                <TextField
                  fullWidth
                  label="قالب نمایش"
                  value={componentForm.displayFormat}
                  onChange={(e) => setComponentForm({ ...componentForm, displayFormat: e.target.value })}
                  helperText="از {value} برای مقدار و {unit} برای واحد استفاده کنید"
                  placeholder="{value} {unit}"
                />
              </>
            )}

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                type="number"
                label="اولویت"
                value={componentForm.priority}
                onChange={(e) => setComponentForm({ ...componentForm, priority: parseInt(e.target.value) || 0 })}
                helperText="عدد کمتر = اولویت بالاتر"
                sx={{ width: 150 }}
              />
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>انصراف</Button>
          <Button onClick={handleSave} variant="contained" disabled={!componentForm.name || !componentForm.label}>
            ذخیره
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

