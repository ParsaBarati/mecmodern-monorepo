import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddDefaultFieldsToCategoryRow1732656000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if columns already exist before adding them
    const table = await queryRunner.getTable('category_rows');
    
    if (table) {
      const hasDefaultPriority = table.findColumnByName('defaultPriority');
      const hasDefaultModel = table.findColumnByName('defaultModel');

      if (!hasDefaultPriority) {
        await queryRunner.addColumn(
          'category_rows',
          new TableColumn({
            name: 'defaultPriority',
            type: 'int',
            isNullable: true,
            comment: 'Default priority for this row in category (1, 2, or 3)',
          }),
        );
      }

      if (!hasDefaultModel) {
        await queryRunner.addColumn(
          'category_rows',
          new TableColumn({
            name: 'defaultModel',
            type: 'varchar',
            length: '50',
            isNullable: true,
            comment: 'Model for rail category defaults (T5T9, T5T16, T9T16)',
          }),
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('category_rows');
    
    if (table) {
      const hasDefaultPriority = table.findColumnByName('defaultPriority');
      const hasDefaultModel = table.findColumnByName('defaultModel');

      if (hasDefaultPriority) {
        await queryRunner.dropColumn('category_rows', 'defaultPriority');
      }

      if (hasDefaultModel) {
        await queryRunner.dropColumn('category_rows', 'defaultModel');
      }
    }
  }
}

