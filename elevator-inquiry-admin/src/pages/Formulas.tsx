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
  Tabs,
  Tab,
  Stack,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Functions as FunctionsIcon,
} from '@mui/icons-material';
import api from '../services/api';

interface Formula {
  id?: number;
  name: string;
  category: string;
  formula: string;
  description: string;
  inputs: string[];
  outputs: any;
  part?: string;
  field?: string;
  sheet?: string;
  cell?: string;
  isActive: boolean;
  priority: number;
}

interface LookupTable {
  id?: number;
  name: string;
  description: string;
  data: any;
  sourceSheet?: string;
  sourceRange?: string;
  isActive: boolean;
}

const categories = [
  { value: 'building_info', label: 'اطلاعات ساختمان' },
  { value: 'part_selection', label: 'انتخاب قطعه' },
  { value: 'quantity_calculation', label: 'محاسبه تعداد' },
  { value: 'price_lookup', label: 'جستجوی قیمت' },
  { value: 'total_price', label: 'محاسبه قیمت کل' },
  { value: 'motor_matching', label: 'تطبیق موتور' },
];

export default function Formulas() {
  const [tab, setTab] = useState(0);
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [lookupTables, setLookupTables] = useState<LookupTable[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Formula Dialog State
  const [formulaDialogOpen, setFormulaDialogOpen] = useState(false);
  const [editingFormula, setEditingFormula] = useState<Formula | null>(null);
  const [formulaForm, setFormulaForm] = useState<Formula>({
    name: '',
    category: 'building_info',
    formula: '',
    description: '',
    inputs: [],
    outputs: null,
    part: '',
    field: '',
    sheet: 'Kesheshi',
    cell: '',
    isActive: true,
    priority: 0,
  });

  // Lookup Table Dialog State
  const [lookupDialogOpen, setLookupDialogOpen] = useState(false);
  const [editingLookup, setEditingLookup] = useState<LookupTable | null>(null);
  const [lookupForm, setLookupForm] = useState<LookupTable>({
    name: '',
    description: '',
    data: {},
    sourceSheet: '',
    sourceRange: '',
    isActive: true,
  });
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    loadData();
  }, [tab]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      if (tab === 0) {
        const response = await api.get('/api/admin/formulas');
        setFormulas(response.data);
      } else {
        const response = await api.get('/api/admin/formulas/lookup-tables/all');
        setLookupTables(response.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در بارگذاری اطلاعات');
    } finally {
      setLoading(false);
    }
  };

  // ========== Formula Functions ==========

  const handleOpenFormulaDialog = (formula?: Formula) => {
    if (formula) {
      setEditingFormula(formula);
      setFormulaForm(formula);
    } else {
      setEditingFormula(null);
      setFormulaForm({
        name: '',
        category: 'building_info',
        formula: '',
        description: '',
        inputs: [],
        outputs: null,
        part: '',
        field: '',
        sheet: 'Kesheshi',
        cell: '',
        isActive: true,
        priority: 0,
      });
    }
    setFormulaDialogOpen(true);
  };

  const handleCloseFormulaDialog = () => {
    setFormulaDialogOpen(false);
    setEditingFormula(null);
  };

  const handleSaveFormula = async () => {
    setError('');
    setSuccess('');
    try {
      if (editingFormula) {
        await api.put(`/api/admin/formulas/${editingFormula.id}`, formulaForm);
        setSuccess('فرمول با موفقیت به‌روزرسانی شد');
      } else {
        await api.post('/api/admin/formulas', formulaForm);
        setSuccess('فرمول با موفقیت ایجاد شد');
      }
      handleCloseFormulaDialog();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در ذخیره فرمول');
    }
  };

  const handleDeleteFormula = async (id: number) => {
    if (!window.confirm('آیا از حذف این فرمول اطمینان دارید؟')) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.delete(`/api/admin/formulas/${id}`);
      setSuccess('فرمول با موفقیت حذف شد');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در حذف فرمول');
    }
  };

  // ========== Lookup Table Functions ==========

  const handleOpenLookupDialog = (table?: LookupTable) => {
    if (table) {
      setEditingLookup(table);
      setLookupForm(table);
    } else {
      setEditingLookup(null);
      setLookupForm({
        name: '',
        description: '',
        data: {},
        sourceSheet: '',
        sourceRange: '',
        isActive: true,
      });
    }
    setLookupDialogOpen(true);
  };

  const handleCloseLookupDialog = () => {
    setLookupDialogOpen(false);
    setEditingLookup(null);
  };

  const handleSaveLookup = async () => {
    setError('');
    setSuccess('');
    try {
      if (editingLookup) {
        await api.put(`/api/admin/formulas/lookup-tables/${editingLookup.id}`, lookupForm);
        setSuccess('جدول جستجو با موفقیت به‌روزرسانی شد');
      } else {
        await api.post('/api/admin/formulas/lookup-tables', lookupForm);
        setSuccess('جدول جستجو با موفقیت ایجاد شد');
      }
      handleCloseLookupDialog();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در ذخیره جدول جستجو');
    }
  };

  const handleDeleteLookup = async (id: number) => {
    if (!window.confirm('آیا از حذف این جدول جستجو اطمینان دارید؟')) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.delete(`/api/admin/formulas/lookup-tables/${id}`);
      setSuccess('جدول جستجو با موفقیت حذف شد');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در حذف جدول جستجو');
    }
  };

  const getCategoryLabel = (value: string) => {
    const category = categories.find((c) => c.value === value);
    return category ? category.label : value;
  };

  // ========== Seed Formulas ==========

  const handleSeedFormulas = async () => {
    if (!window.confirm('آیا می‌خواهید فرمول‌های اکسل را بارگذاری کنید؟ این عملیات فرمول‌های موجود را جایگزین می‌کند.')) {
      return;
    }
    setSeeding(true);
    setError('');
    setSuccess('');
    try {
      const response = await api.post('/api/admin/formulas/seed');
      if (response.data.success) {
        setSuccess(response.data.message);
        loadData();
      } else {
        setError(response.data.message || 'خطا در بارگذاری فرمول‌ها');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در بارگذاری فرمول‌ها');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FunctionsIcon sx={{ fontSize: 40 }} />
          <Typography variant="h4">مدیریت فرمول‌ها</Typography>
        </Box>
        <Button
          variant="outlined"
          color="success"
          onClick={handleSeedFormulas}
          disabled={seeding}
        >
          {seeding ? 'در حال بارگذاری...' : '📥 بارگذاری فرمول‌های اکسل'}
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_e: any, v: number) => setTab(v)}>
          <Tab label="فرمول‌ها" />
          <Tab label="جداول جستجو" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Paper sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">فرمول‌ها ({formulas.length})</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenFormulaDialog()}
            >
              افزودن فرمول
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>نام</TableCell>
                  <TableCell>دسته‌بندی</TableCell>
                  <TableCell>فرمول</TableCell>
                  <TableCell>قطعه</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {formulas.map((formula) => (
                  <TableRow key={formula.id}>
                    <TableCell>{formula.name}</TableCell>
                    <TableCell>
                      <Chip label={getCategoryLabel(formula.category)} size="small" />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <code style={{ fontSize: '0.85em' }}>{formula.formula}</code>
                    </TableCell>
                    <TableCell>{formula.part || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={formula.isActive ? 'فعال' : 'غیرفعال'}
                        color={formula.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenFormulaDialog(formula)}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteFormula(formula.id!)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {tab === 1 && (
        <Paper sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">جداول جستجو ({lookupTables.length})</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenLookupDialog()}
            >
              افزودن جدول جستجو
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>نام</TableCell>
                  <TableCell>توضیحات</TableCell>
                  <TableCell>منبع</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lookupTables.map((table) => (
                  <TableRow key={table.id}>
                    <TableCell>{table.name}</TableCell>
                    <TableCell>{table.description}</TableCell>
                    <TableCell>{table.sourceSheet || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={table.isActive ? 'فعال' : 'غیرفعال'}
                        color={table.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenLookupDialog(table)}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteLookup(table.id!)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Formula Edit Dialog */}
      <Dialog open={formulaDialogOpen} onClose={handleCloseFormulaDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editingFormula ? 'ویرایش فرمول' : 'افزودن فرمول جدید'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="نام فرمول"
              value={formulaForm.name}
              onChange={(e: any) => setFormulaForm({ ...formulaForm, name: e.target.value })}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>دسته‌بندی</InputLabel>
                <Select
                  value={formulaForm.category}
                  onChange={(e: any) => setFormulaForm({ ...formulaForm, category: e.target.value })}
                  label="دسته‌بندی"
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                fullWidth
                label="اولویت"
                type="number"
                value={formulaForm.priority}
                onChange={(e: any) => setFormulaForm({ ...formulaForm, priority: parseInt(e.target.value) })}
              />
            </Box>
            <TextField
              fullWidth
              label="فرمول"
              value={formulaForm.formula}
              onChange={(e: any) => setFormulaForm({ ...formulaForm, formula: e.target.value })}
              multiline
              rows={3}
              placeholder="مثال: ((C2-1)*C4)+6"
            />
            <TextField
              fullWidth
              label="توضیحات"
              value={formulaForm.description}
              onChange={(e: any) => setFormulaForm({ ...formulaForm, description: e.target.value })}
              multiline
              rows={2}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="قطعه"
                value={formulaForm.part || ''}
                onChange={(e: any) => setFormulaForm({ ...formulaForm, part: e.target.value })}
              />
              <TextField
                fullWidth
                label="فیلد"
                value={formulaForm.field || ''}
                onChange={(e: any) => setFormulaForm({ ...formulaForm, field: e.target.value })}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Sheet"
                value={formulaForm.sheet || ''}
                onChange={(e: any) => setFormulaForm({ ...formulaForm, sheet: e.target.value })}
              />
              <TextField
                fullWidth
                label="Cell"
                value={formulaForm.cell || ''}
                onChange={(e: any) => setFormulaForm({ ...formulaForm, cell: e.target.value })}
              />
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseFormulaDialog}>انصراف</Button>
          <Button onClick={handleSaveFormula} variant="contained">
            ذخیره
          </Button>
        </DialogActions>
      </Dialog>

      {/* Lookup Table Edit Dialog */}
      <Dialog open={lookupDialogOpen} onClose={handleCloseLookupDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editingLookup ? 'ویرایش جدول جستجو' : 'افزودن جدول جستجو جدید'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="نام جدول"
              value={lookupForm.name}
              onChange={(e: any) => setLookupForm({ ...lookupForm, name: e.target.value })}
            />
            <TextField
              fullWidth
              label="توضیحات"
              value={lookupForm.description}
              onChange={(e: any) => setLookupForm({ ...lookupForm, description: e.target.value })}
              multiline
              rows={2}
            />
            <TextField
              fullWidth
              label="داده (JSON)"
              value={JSON.stringify(lookupForm.data, null, 2)}
              onChange={(e: any) => {
                try {
                  setLookupForm({ ...lookupForm, data: JSON.parse(e.target.value) });
                } catch (err) {
                  // Invalid JSON, don't update
                }
              }}
              multiline
              rows={6}
              placeholder='{"مسکونی": 3.6, "اداری": 4.5}'
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Sheet منبع"
                value={lookupForm.sourceSheet || ''}
                onChange={(e: any) => setLookupForm({ ...lookupForm, sourceSheet: e.target.value })}
              />
              <TextField
                fullWidth
                label="Range منبع"
                value={lookupForm.sourceRange || ''}
                onChange={(e: any) => setLookupForm({ ...lookupForm, sourceRange: e.target.value })}
              />
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseLookupDialog}>انصراف</Button>
          <Button onClick={handleSaveLookup} variant="contained">
            ذخیره
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

