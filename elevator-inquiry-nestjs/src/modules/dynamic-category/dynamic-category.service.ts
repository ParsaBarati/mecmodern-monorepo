import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../../entities/category.entity';
import { CategoryRow } from '../../entities/category-row.entity';
import * as ExcelJS from 'exceljs';

@Injectable()
export class DynamicCategoryService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(CategoryRow)
    private rowRepository: Repository<CategoryRow>,
  ) {}

  async findAllCategories(): Promise<Category[]> {
    return this.categoryRepository.find();
  }

  async findCategoryById(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async findCategoryByName(name: string): Promise<Category | null> {
    return this.categoryRepository.findOne({ where: { name } });
  }

  async findCategoryByDisplaySection(section: string): Promise<Category | null> {
    return this.categoryRepository.findOne({ where: { displaySection: section } });
  }

  async createCategory(categoryData: Partial<Category>): Promise<Category> {
    const category = this.categoryRepository.create(categoryData);
    return this.categoryRepository.save(category);
  }

  async updateCategory(id: number, categoryData: Partial<Category>): Promise<Category> {
    await this.findCategoryById(id);
    await this.categoryRepository.update(id, categoryData);
    return this.findCategoryById(id);
  }

  async deleteCategory(id: number): Promise<void> {
    await this.findCategoryById(id);
    await this.categoryRepository.delete(id);
  }

  async findRowsByCategory(categoryId: number): Promise<CategoryRow[]> {
    return this.rowRepository.find({ where: { categoryId } });
  }

  async createRow(categoryId: number, rowData: Record<string, any>): Promise<CategoryRow> {
    const row = this.rowRepository.create({
      categoryId,
      data: rowData,
    });
    return this.rowRepository.save(row);
  }

  async exportToExcel(categoryId: number): Promise<ExcelJS.Workbook> {
    const category = await this.findCategoryById(categoryId);
    const rows = await this.findRowsByCategory(categoryId);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(category.name);

    // Add headers
    if (category.columns) {
      worksheet.addRow(category.columns.map(col => col.name));
    }

    // Add data rows
    rows.forEach(row => {
      const rowData = category.columns?.map(col => row.data[col.name] || '') || [];
      worksheet.addRow(rowData);
    });

    return workbook;
  }

  async importFromExcel(categoryId: number, fileBuffer: Buffer, replaceAll: boolean = true): Promise<number> {
    const category = await this.findCategoryById(categoryId);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(fileBuffer as any);
    
    const worksheet = workbook.worksheets[0];
    let importedCount = 0;

    // Clear existing data if replaceAll is true
    if (replaceAll) {
      await this.rowRepository.delete({ categoryId });
    }

    // Process each row in the Excel file
    const promises: Promise<any>[] = [];
    worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header row
      
      const rowData: Record<string, any> = {};
      if (category.columns) {
        category.columns.forEach((col, index) => {
          const cell = row.getCell(index + 1);
          let cellValue = cell.value;

          // Handle Excel date objects and formula results
          if (cellValue && typeof cellValue === 'object') {
            if ('result' in cellValue) {
              cellValue = cellValue.result; // Get formula result
            } else if ('text' in cellValue) {
              cellValue = cellValue.text; // Get rich text
            } else if (cellValue instanceof Date) {
              cellValue = cellValue.toISOString(); // Convert date to string
            } else {
              cellValue = String(cellValue); // Fallback to string
            }
          }

          // Convert cell value to appropriate type
          if (col.type === 'number') {
            if (cellValue === null || cellValue === undefined || cellValue === '') {
              rowData[col.name] = null;
            } else {
              const parsed = parseFloat(String(cellValue));
              rowData[col.name] = isNaN(parsed) ? null : parsed;
            }
          } else if (col.type === 'boolean') {
            rowData[col.name] = cellValue === true || cellValue === 'true' || cellValue === 1 || String(cellValue).toLowerCase() === 'yes';
          } else {
            // For string type, clean up the value
            if (cellValue === null || cellValue === undefined) {
              rowData[col.name] = '';
            } else {
              rowData[col.name] = String(cellValue).trim();
            }
          }
        });
      }

      promises.push(this.createRow(categoryId, rowData));
      importedCount++;
    });

    // Wait for all rows to be inserted
    await Promise.all(promises);

    return importedCount;
  }

  async clearCategoryRows(categoryId: number): Promise<void> {
    await this.rowRepository.delete({ categoryId });
  }

  async updateRow(
    rowId: number, 
    rowData: Record<string, any>,
    defaultPriority?: number | null,
    defaultModel?: string | null
  ): Promise<CategoryRow> {
    const updateData: any = { data: rowData };
    if (defaultPriority !== undefined) {
      updateData.defaultPriority = defaultPriority;
    }
    if (defaultModel !== undefined) {
      updateData.defaultModel = defaultModel;
    }
    await this.rowRepository.update(rowId, updateData);
    const updatedRow = await this.rowRepository.findOne({ where: { id: rowId } });
    if (!updatedRow) {
      throw new NotFoundException(`Row with ID ${rowId} not found`);
    }
    return updatedRow;
  }

  async deleteRow(rowId: number): Promise<void> {
    await this.rowRepository.delete(rowId);
  }

  async deleteAllRowsByCategory(categoryId: number): Promise<void> {
    await this.rowRepository.delete({ categoryId });
  }
}
