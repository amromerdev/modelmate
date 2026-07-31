import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import { parse } from 'csv-parse/sync';
import { requireUser, resolveDatasetPath } from '@/lib/api-auth';

interface DataPoint {
  [key: string]: string | number;
}

interface Visualization {
  type: string;
  data: any;
  layout: any;
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireUser(request);
    if ('response' in auth) {
      return auth.response;
    }

    const searchParams = request.nextUrl.searchParams;
    const filePath = searchParams.get('filePath');

    if (!filePath) {
      return NextResponse.json(
        { error: 'File path is required' },
        { status: 400 }
      );
    }

    const absolutePath = resolveDatasetPath(filePath);
    if (!absolutePath) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    const fileContent = fs.readFileSync(absolutePath, 'utf-8');
    const records: DataPoint[] = parse(fileContent, {
      columns: true,
      skip_empty_lines: true
    });

    const numericColumns: string[] = [];
    const categoricalColumns: string[] = [];

    // Identify column types
    if (records.length > 0) {
      Object.keys(records[0]).forEach((column: string) => {
        const isNumeric = records.every((record: DataPoint) => 
          !isNaN(Number(record[column]))
        );
        if (isNumeric) {
          numericColumns.push(column);
        } else {
          categoricalColumns.push(column);
        }
      });
    }

    const visualizations: Visualization[] = [];

    // Generate histogram for first numeric column
    if (numericColumns.length > 0) {
      const column = numericColumns[0];
      const values = records.map((record: DataPoint) => Number(record[column]));
      visualizations.push({
        type: 'histogram',
        data: [{
          x: values,
          type: 'histogram',
          name: column
        }],
        layout: {
          title: `Distribution of ${column}`,
          xaxis: { title: column },
          yaxis: { title: 'Count' }
        }
      });
    }

    // Generate bar chart for first categorical column
    if (categoricalColumns.length > 0) {
      const column = categoricalColumns[0];
      const counts: { [key: string]: number } = {};
      records.forEach((record: DataPoint) => {
        const value = String(record[column]);
        counts[value] = (counts[value] || 0) + 1;
      });

      visualizations.push({
        type: 'bar',
        data: [{
          x: Object.keys(counts),
          y: Object.values(counts),
          type: 'bar',
          name: column
        }],
        layout: {
          title: `Distribution of ${column}`,
          xaxis: { title: column },
          yaxis: { title: 'Count' }
        }
      });
    }

    // Generate scatter plot for first two numeric columns
    if (numericColumns.length >= 2) {
      const xColumn = numericColumns[0];
      const yColumn = numericColumns[1];
      visualizations.push({
        type: 'scatter',
        data: [{
          x: records.map((record: DataPoint) => Number(record[xColumn])),
          y: records.map((record: DataPoint) => Number(record[yColumn])),
          type: 'scatter',
          mode: 'markers',
          name: `${xColumn} vs ${yColumn}`
        }],
        layout: {
          title: `${xColumn} vs ${yColumn}`,
          xaxis: { title: xColumn },
          yaxis: { title: yColumn }
        }
      });
    }

    // Generate pie chart for categorical column with at least 2 categories
    if (categoricalColumns.length > 0) {
      const column = categoricalColumns[0];
      const counts: { [key: string]: number } = {};
      records.forEach((record: DataPoint) => {
        const value = String(record[column]);
        counts[value] = (counts[value] || 0) + 1;
      });

      if (Object.keys(counts).length >= 2) {
        visualizations.push({
          type: 'pie',
          data: [{
            labels: Object.keys(counts),
            values: Object.values(counts),
            type: 'pie',
            name: column
          }],
          layout: {
            title: `Distribution of ${column}`,
            showlegend: true
          }
        });
      }
    }

    return NextResponse.json({ visualizations });
  } catch (error) {
    console.error('Error generating visualizations:', error);
    return NextResponse.json(
      { error: 'Failed to generate visualizations' },
      { status: 500 }
    );
  }
} 