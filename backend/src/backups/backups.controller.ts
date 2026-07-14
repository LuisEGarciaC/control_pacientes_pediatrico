import { Controller, Post, Body, Get, UseGuards, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Backups')
@Controller('backups')
@UseGuards(JwtAuthGuard)
export class BackupsController {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  @Get('tables')
  @ApiOperation({ summary: 'Listar todas las tablas de la base de datos' })
  async getTables() {
    const result = await this.dataSource.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`,
    );
    return result.map((r: { tablename: string }) => r.tablename);
  }

  @Post('export')
  @ApiOperation({ summary: 'Exportar tablas seleccionadas en formato SQL' })
  @ApiBody({ schema: { properties: { tables: { type: 'array', items: { type: 'string' } } } } })
  async exportTables(@Body('tables') tables: string[], @Res() res: Response) {
    if (!tables || tables.length === 0) {
      tables = (
        await this.dataSource.query(
          `SELECT tablename FROM pg_tables WHERE schemaname = 'public'`,
        )
      ).map((r: { tablename: string }) => r.tablename);
    }

    let sql = `-- Backup generado el ${new Date().toISOString()}\n-- Base de datos: ${this.dataSource.options.database}\n\n`;

    for (const table of tables) {
      const safeTable = table.replace(/[^a-z0-9_]/gi, '');
      if (!safeTable) continue;

      sql += `-- Tabla: ${safeTable}\n`;
      sql += `DROP TABLE IF EXISTS "${safeTable}" CASCADE;\n`;

      const columns = await this.dataSource.query(
        `SELECT column_name, data_type, character_maximum_length, is_nullable, column_default
         FROM information_schema.columns
         WHERE table_name = $1 AND table_schema = 'public'
         ORDER BY ordinal_position`,
        [safeTable],
      );

      if (columns.length > 0) {
        sql += `CREATE TABLE "${safeTable}" (\n`;
        const colDefs = columns.map((col: any) => {
          let type = col.data_type;
          if (col.character_maximum_length) {
            type += `(${col.character_maximum_length})`;
          }
          if (type === 'integer' && col.column_default?.includes('nextval')) {
            type = 'SERIAL';
          }
          const nullable = col.is_nullable === 'YES' ? '' : ' NOT NULL';
          const def = col.column_default && !col.column_default.includes('nextval')
            ? ` DEFAULT ${col.column_default}`
            : '';
          return `  "${col.column_name}" ${type}${nullable}${def}`;
        });
        sql += colDefs.join(',\n');
        sql += `\n);\n`;
      }

      const rows = await this.dataSource.query(`SELECT * FROM "${safeTable}"`);
      if (rows.length > 0) {
        const colNames = columns.map((c: any) => `"${c.column_name}"`).join(', ');
        for (const row of rows) {
          const values = columns.map((col: any) => {
            const val = row[col.column_name];
            if (val === null) return 'NULL';
            if (typeof val === 'number') return String(val);
            if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
            if (val instanceof Date) return `'${val.toISOString()}'`;
            if (typeof val === 'string') {
              return `'${val.replace(/'/g, "''")}'`;
            }
            return `'${String(val).replace(/'/g, "''")}'`;
          });
          sql += `INSERT INTO "${safeTable}" (${colNames}) VALUES (${values.join(', ')});\n`;
        }
      }
      sql += `\n`;
    }

    sql += `-- Fin del backup\n`;

    res.setHeader('Content-Type', 'application/sql');
    res.setHeader('Content-Disposition', `attachment; filename="backup_${new Date().toISOString().slice(0, 10)}.sql"`);
    res.send(sql);
  }
}
