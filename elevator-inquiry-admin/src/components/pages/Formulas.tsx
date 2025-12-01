'use client';

import React, { useState, useEffect, useRef } from "react";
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  FormHelperText,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Functions as FunctionsIcon,
  ExpandMore as ExpandMoreIcon,
  DeleteForever as DeleteForeverIcon,
} from "@mui/icons-material";
import api from "../../services/api";

interface Formula {
  id?: number;
  name: string;
  formula: string;
  description: string;
  targetSection: string;
  targetField: string;
  variableMappings: Record<
    string,
    {
      source: "userInput" | "category" | "calculated";
      sourceId?: number;
      sourceField?: string;
      description?: string;
    }
  >;
  calculationType: string;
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

interface Variable {
  name: string;
  label: string;
  type?: string;
  description: string;
}

interface Category {
  id: number;
  name: string;
  fields: Array<{ name: string; type: string }>;
}

export default function Formulas() {
  const [tab, setTab] = useState(0);
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [lookupTables, setLookupTables] = useState<LookupTable[]>([]);
  const [, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Metadata
  const [userInputs, setUserInputs] = useState<Variable[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [calculatedFields, setCalculatedFields] = useState<Variable[]>([]);
  const [targetSections, setTargetSections] = useState<any[]>([]);
  const [calculationTypes, setCalculationTypes] = useState<any[]>([]);

  // Formula Dialog State
  const [formulaDialogOpen, setFormulaDialogOpen] = useState(false);
  const [editingFormula, setEditingFormula] = useState<Formula | null>(null);
  const [formulaForm, setFormulaForm] = useState<Formula>({
    name: "",
    formula: "",
    description: "",
    targetSection: "accessories",
    targetField: "",
    variableMappings: {},
    calculationType: "arithmetic",
    isActive: true,
    priority: 0,
  });

  // Lookup Table Dialog State
  const [lookupDialogOpen, setLookupDialogOpen] = useState(false);
  const [editingLookup, setEditingLookup] = useState<LookupTable | null>(null);
  const [lookupForm, setLookupForm] = useState<LookupTable>({
    name: "",
    description: "",
    data: {},
    sourceSheet: "",
    sourceRange: "",
    isActive: true,
  });

  const focusedElementRef = useRef<
    HTMLInputElement | HTMLTextAreaElement | null
  >(null);

  useEffect(() => {
    loadMetadata();
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    if (focusedElementRef.current && formulaDialogOpen) {
      // Use requestAnimationFrame to ensure focus happens after render
      requestAnimationFrame(() => {
        if (focusedElementRef.current) {
          focusedElementRef.current.focus();
          focusedElementRef.current = null;
        }
      });
    }
  }, [formulaDialogOpen, formulaForm.variableMappings]);

  const loadMetadata = async () => {
    try {
      const [varsResponse, sectionsResponse, typesResponse] = await Promise.all(
        [
          api.get("/api/admin/formulas/metadata/variables"),
          api.get("/api/admin/formulas/metadata/sections"),
          api.get("/api/admin/formulas/metadata/calculation-types"),
        ]
      );

      setUserInputs(varsResponse.data.userInputs || []);
      setCategories(varsResponse.data.categories || []);
      setCalculatedFields(varsResponse.data.calculatedFields || []);
      setTargetSections(sectionsResponse.data || []);
      setCalculationTypes(typesResponse.data || []);
    } catch (err: any) {
      console.error("Error loading metadata:", err);
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      if (tab === 0) {
        const response = await api.get("/api/admin/formulas");
        setFormulas(response.data);
      } else {
        const response = await api.get("/api/admin/formulas/lookup-tables/all");
        setLookupTables(response.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "خطا در بارگذاری اطلاعات");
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
        name: "",
        formula: "",
        description: "",
        targetSection: "accessories",
        targetField: "",
        variableMappings: {},
        calculationType: "arithmetic",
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
    setError("");
    setSuccess("");
    try {
      if (editingFormula) {
        await api.put(`/api/admin/formulas/${editingFormula.id}`, formulaForm);
        setSuccess("فرمول با موفقیت به‌روزرسانی شد");
      } else {
        await api.post("/api/admin/formulas", formulaForm);
        setSuccess("فرمول با موفقیت ایجاد شد");
      }
      handleCloseFormulaDialog();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "خطا در ذخیره فرمول");
    }
  };

  const handleDeleteFormula = async (id: number) => {
    if (!window.confirm("آیا از حذف این فرمول اطمینان دارید؟")) {
      return;
    }
    setError("");
    setSuccess("");
    try {
      await api.delete(`/api/admin/formulas/${id}`);
      setSuccess("فرمول با موفقیت حذف شد");
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "خطا در حذف فرمول");
    }
  };

  const handleDeleteAllFormulas = async () => {
    if (
      !window.confirm(
        "آیا از حذف همه فرمول‌ها اطمینان دارید؟ این عملیات قابل بازگشت نیست!"
      )
    ) {
      return;
    }
    setError("");
    setSuccess("");
    try {
      const response = await api.delete("/api/admin/formulas");
      setSuccess(`${response.data.count} فرمول با موفقیت حذف شد`);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "خطا در حذف فرمول‌ها");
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
        name: "",
        description: "",
        data: {},
        sourceSheet: "",
        sourceRange: "",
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
    setError("");
    setSuccess("");
    try {
      if (editingLookup) {
        await api.put(
          `/api/admin/formulas/lookup-tables/${editingLookup.id}`,
          lookupForm
        );
        setSuccess("جدول جستجو با موفقیت به‌روزرسانی شد");
      } else {
        await api.post("/api/admin/formulas/lookup-tables", lookupForm);
        setSuccess("جدول جستجو با موفقیت ایجاد شد");
      }
      handleCloseLookupDialog();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "خطا در ذخیره جدول جستجو");
    }
  };

  const handleDeleteLookup = async (id: number) => {
    if (!window.confirm("آیا از حذف این جدول جستجو اطمینان دارید؟")) {
      return;
    }
    setError("");
    setSuccess("");
    try {
      await api.delete(`/api/admin/formulas/lookup-tables/${id}`);
      setSuccess("جدول جستجو با موفقیت حذف شد");
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "خطا در حذف جدول جستجو");
    }
  };

  const addVariableMapping = () => {
    const varName = `variable${
      Object.keys(formulaForm.variableMappings).length + 1
    }`;
    setFormulaForm({
      ...formulaForm,
      variableMappings: {
        ...formulaForm.variableMappings,
        [varName]: {
          source: "userInput",
          description: "",
        },
      },
    });
  };

  const updateVariableMapping = (
    oldName: string,
    newName: string,
    newMapping: any,
    element?: HTMLInputElement | HTMLTextAreaElement // Accept both input and textarea
  ) => {
    // Store the input element if provided
    if (element) {
      focusedElementRef.current = element;
    }

    const newMappings = { ...formulaForm.variableMappings };
    if (oldName !== newName) {
      delete newMappings[oldName];
    }
    newMappings[newName] = newMapping;
    setFormulaForm({ ...formulaForm, variableMappings: newMappings });
  };

  const deleteVariableMapping = (varName: string) => {
    const newMappings = { ...formulaForm.variableMappings };
    delete newMappings[varName];
    setFormulaForm({ ...formulaForm, variableMappings: newMappings });
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <FunctionsIcon sx={{ fontSize: 40 }} />
          <Typography variant="h4">مدیریت فرمول‌ها</Typography>
        </Box>
        {tab === 0 && (
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteForeverIcon />}
            onClick={handleDeleteAllFormulas}
          >
            حذف همه فرمول‌ها
          </Button>
        )}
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

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_e: any, v: number) => setTab(v)}>
          <Tab label="فرمول‌ها" />
          <Tab label="جداول جستجو" />
          <Tab label="راهنما" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Paper sx={{ p: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Typography variant="h6">فرمول‌ها ({formulas.length})</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenFormulaDialog()}
            >
              افزودن فرمول جدید
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>نام</TableCell>
                  <TableCell>بخش هدف</TableCell>
                  <TableCell>فرمول</TableCell>
                  <TableCell>نوع محاسبه</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {formulas.map((formula) => (
                  <TableRow key={formula.id}>
                    <TableCell>{formula.name}</TableCell>
                    <TableCell>
                      <Chip
                        label={
                          targetSections.find(
                            (s) => s.value === formula.targetSection
                          )?.label || formula.targetSection
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell
                      sx={{
                        maxWidth: 300,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      <code style={{ fontSize: "0.85em" }}>
                        {formula.formula}
                      </code>
                    </TableCell>
                    <TableCell>{formula.calculationType}</TableCell>
                    <TableCell>
                      <Chip
                        label={formula.isActive ? "فعال" : "غیرفعال"}
                        color={formula.isActive ? "success" : "default"}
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
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Typography variant="h6">
              جداول جستجو ({lookupTables.length})
            </Typography>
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
                  <TableCell>تعداد ردیف</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lookupTables.map((table) => (
                  <TableRow key={table.id}>
                    <TableCell>{table.name}</TableCell>
                    <TableCell>{table.description}</TableCell>
                    <TableCell>
                      {typeof table.data === "object"
                        ? Object.keys(table.data).length
                        : 0}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={table.isActive ? "فعال" : "غیرفعال"}
                        color={table.isActive ? "success" : "default"}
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

      {tab === 2 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>
            راهنمای استفاده از سیستم فرمول‌ها
          </Typography>

          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">متغیرهای قابل استفاده</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="subtitle1" gutterBottom>
                <strong>ورودی‌های کاربر:</strong>
              </Typography>
              {userInputs.map((input) => (
                <Chip
                  key={input.name}
                  label={
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-start",
                      }}
                    >
                      <span style={{ fontWeight: "bold", fontSize: "0.95em" }}>
                        {input.label}
                      </span>
                      <span style={{ fontSize: "0.75em", color: "#666" }}>
                        {input.name}
                      </span>
                    </Box>
                  }
                  sx={{ m: 0.5, height: "auto", py: 0.5 }}
                  variant="outlined"
                  color="primary"
                />
              ))}

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle1" gutterBottom>
                <strong>فیلدهای محاسبه شده:</strong>
              </Typography>
              {calculatedFields.map((field) => (
                <Chip
                  key={field.name}
                  label={
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-start",
                      }}
                    >
                      <span style={{ fontWeight: "bold", fontSize: "0.95em" }}>
                        {field.label}
                      </span>
                      <span style={{ fontSize: "0.75em", color: "#666" }}>
                        {field.name}
                      </span>
                    </Box>
                  }
                  sx={{ m: 0.5, height: "auto", py: 0.5 }}
                  variant="outlined"
                  color="secondary"
                />
              ))}
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">انواع محاسبات</Typography>
            </AccordionSummary>
            <AccordionDetails>
              {calculationTypes.map((type) => (
                <Box key={type.value} sx={{ mb: 2 }}>
                  <Typography variant="subtitle1">
                    <strong>{type.label}</strong>
                  </Typography>
                  {type.examples.map((ex: string, idx: number) => (
                    <Typography
                      key={idx}
                      variant="body2"
                      sx={{ fontFamily: "monospace", ml: 2 }}
                    >
                      • {ex}
                    </Typography>
                  ))}
                </Box>
              ))}
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">بخش‌های هدف</Typography>
            </AccordionSummary>
            <AccordionDetails>
              {targetSections.map((section) => (
                <Box key={section.value} sx={{ mb: 1 }}>
                  <Typography variant="subtitle1">
                    <strong>{section.label}:</strong> {section.description}
                  </Typography>
                </Box>
              ))}
            </AccordionDetails>
          </Accordion>
        </Paper>
      )}

      {/* Formula Edit Dialog */}
      <Dialog
        open={formulaDialogOpen}
        onClose={handleCloseFormulaDialog}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          {editingFormula ? "ویرایش فرمول" : "افزودن فرمول جدید"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="نام فرمول"
              value={formulaForm.name}
              onChange={(e) =>
                setFormulaForm({ ...formulaForm, name: e.target.value })
              }
              required
            />

            <Box sx={{ display: "flex", gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>بخش هدف</InputLabel>
                <Select
                  value={formulaForm.targetSection}
                  onChange={(e) =>
                    setFormulaForm({
                      ...formulaForm,
                      targetSection: e.target.value,
                    })
                  }
                  label="بخش هدف"
                >
                  {targetSections.map((section) => (
                    <MenuItem key={section.value} value={section.value}>
                      {section.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  بخشی که نتیجه فرمول در آن نمایش داده می‌شود
                </FormHelperText>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>نام فیلد هدف</InputLabel>
                <Select
                  value={formulaForm.targetField}
                  onChange={(e) =>
                    setFormulaForm({
                      ...formulaForm,
                      targetField: e.target.value,
                    })
                  }
                  label="نام فیلد هدف"
                >
                  <MenuItem value="">
                    <em>انتخاب کنید یا مولفه جدید ایجاد کنید</em>
                  </MenuItem>
                  {calculatedFields.map((field) => (
                    <MenuItem key={field.name} value={field.name}>
                      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 'bold' }}>{field.label}</span>
                        <span style={{ fontSize: '0.85em', color: '#666' }}>{field.name}</span>
                      </Box>
                    </MenuItem>
                  ))}
                  <Divider sx={{ my: 1 }} />
                  <MenuItem value="__custom__" sx={{ fontStyle: 'italic', color: 'primary.main' }}>
                    + وارد کردن نام دستی...
                  </MenuItem>
                </Select>
                <FormHelperText>
                  نام فیلدی که نتیجه در آن ذخیره می‌شود (از لیست مولفه‌ها انتخاب کنید)
                </FormHelperText>
              </FormControl>
              
              {formulaForm.targetField === '__custom__' && (
                <TextField
                  fullWidth
                  label="نام فیلد سفارشی (انگلیسی)"
                  placeholder="myCustomField"
                  onChange={(e) =>
                    setFormulaForm({
                      ...formulaForm,
                      targetField: e.target.value,
                    })
                  }
                  helperText="نام فیلد را به انگلیسی و camelCase وارد کنید"
                  autoFocus
                />
              )}
            </Box>

            <FormControl fullWidth>
              <InputLabel>نوع محاسبه</InputLabel>
              <Select
                value={formulaForm.calculationType}
                onChange={(e) =>
                  setFormulaForm({
                    ...formulaForm,
                    calculationType: e.target.value,
                  })
                }
                label="نوع محاسبه"
              >
                {calculationTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="فرمول"
              value={formulaForm.formula}
              onChange={(e) =>
                setFormulaForm({ ...formulaForm, formula: e.target.value })
              }
              multiline
              rows={4}
              placeholder=""
              helperText="فرمول محاسباتی را وارد کنید"
              required
            />

            <TextField
              fullWidth
              label="توضیحات"
              value={formulaForm.description}
              onChange={(e) =>
                setFormulaForm({ ...formulaForm, description: e.target.value })
              }
              multiline
              rows={2}
            />

            <Divider />

            <Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="h6">متغیرهای استفاده شده</Typography>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={addVariableMapping}
                >
                  افزودن متغیر
                </Button>
              </Box>

              {Object.entries(formulaForm.variableMappings).map(
                ([varName, mapping], index) => (
                  <Paper
                    key={`variable-${index}`}
                    sx={{ p: 2, mb: 2, bgcolor: "#f5f5f5" }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        gap: 2,
                        alignItems: "center",
                        flexWrap: "wrap",
                      }}
                    >
                      <TextField
                        size="small"
                        label="نام متغیر"
                        value={varName}
                        onChange={(e) => {
                          const newName = e.target.value;
                          // Pass the input element to preserve focus with proper type casting
                          updateVariableMapping(
                            varName,
                            newName,
                            mapping,
                            e.target as HTMLInputElement | HTMLTextAreaElement
                          );
                        }}
                        sx={{ flex: "1 1 200px" }}
                      />
                      <FormControl size="small" sx={{ flex: "1 1 200px" }}>
                        <InputLabel>منبع</InputLabel>
                        <Select
                          value={mapping.source}
                          onChange={(e) =>
                            updateVariableMapping(varName, varName, {
                              ...mapping,
                              source: e.target.value as any,
                            })
                          }
                          label="منبع"
                        >
                          <MenuItem value="userInput">ورودی کاربر</MenuItem>
                          <MenuItem value="category">دسته‌بندی</MenuItem>
                          <MenuItem value="calculated">محاسبه شده</MenuItem>
                        </Select>
                      </FormControl>
                      {mapping.source === "category" && (
                        <>
                          <FormControl size="small" sx={{ flex: "1 1 150px" }}>
                            <InputLabel>دسته‌بندی</InputLabel>
                            <Select
                              value={mapping.sourceId || ""}
                              onChange={(e) =>
                                updateVariableMapping(varName, varName, {
                                  ...mapping,
                                  sourceId: Number(e.target.value),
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
                            size="small"
                            label="فیلد"
                            value={mapping.sourceField || ""}
                            onChange={(e) =>
                              updateVariableMapping(varName, varName, {
                                ...mapping,
                                sourceField: e.target.value,
                              })
                            }
                            sx={{ flex: "1 1 150px" }}
                          />
                        </>
                      )}
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => deleteVariableMapping(varName)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Paper>
                )
              )}
            </Box>

            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                type="number"
                label="اولویت"
                value={formulaForm.priority}
                onChange={(e) =>
                  setFormulaForm({
                    ...formulaForm,
                    priority: parseInt(e.target.value) || 0,
                  })
                }
                sx={{ width: 150 }}
              />
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseFormulaDialog}>انصراف</Button>
          <Button
            onClick={handleSaveFormula}
            variant="contained"
            disabled={!formulaForm.name || !formulaForm.formula}
          >
            ذخیره
          </Button>
        </DialogActions>
      </Dialog>

      {/* Lookup Table Edit Dialog */}
      <Dialog
        open={lookupDialogOpen}
        onClose={handleCloseLookupDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingLookup ? "ویرایش جدول جستجو" : "افزودن جدول جستجو جدید"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="نام جدول"
              value={lookupForm.name}
              onChange={(e) =>
                setLookupForm({ ...lookupForm, name: e.target.value })
              }
              required
              helperText="نام یکتای جدول برای استفاده در فرمول‌ها"
            />
            <TextField
              fullWidth
              label="توضیحات"
              value={lookupForm.description}
              onChange={(e) =>
                setLookupForm({ ...lookupForm, description: e.target.value })
              }
              multiline
              rows={2}
            />
            <TextField
              fullWidth
              label="داده (JSON)"
              value={JSON.stringify(lookupForm.data, null, 2)}
              onChange={(e) => {
                try {
                  setLookupForm({
                    ...lookupForm,
                    data: JSON.parse(e.target.value),
                  });
                } catch (err) {
                  // Invalid JSON, don't update
                }
              }}
              multiline
              rows={10}
              placeholder='{"مسکونی": 3.6, "اداری": 4.5, "تجاری": 4.0}'
              helperText="داده‌ها را به فرمت JSON وارد کنید"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseLookupDialog}>انصراف</Button>
          <Button
            onClick={handleSaveLookup}
            variant="contained"
            disabled={!lookupForm.name}
          >
            ذخیره
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
