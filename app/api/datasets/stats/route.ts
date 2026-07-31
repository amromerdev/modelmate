import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import { parse } from 'csv-parse/sync';
import { requireUser, resolveDatasetPath } from '@/lib/api-auth';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireUser(request);
    if ('response' in auth) {
      return auth.response;
    }

    const searchParams = request.nextUrl.searchParams;
    const filePath = searchParams.get('path');

    if (!filePath) {
      return NextResponse.json(
        { error: 'File path is required' },
        { status: 400 }
      );
    }

    const absolutePath = resolveDatasetPath(filePath);
    if (!absolutePath) {
      return NextResponse.json(
        { error: 'Dataset file not found' },
        { status: 404 }
      );
    }

    // Read the file
    const fileContent = fs.readFileSync(absolutePath, 'utf-8');
    
    // Parse the CSV
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    // Get the columns
    const columns = Object.keys(records[0] || {});
    
    // Calculate statistics
    const numericStats: Record<string, any> = {};
    const categoricalStats: Record<string, any> = {};
    const missingValues: Record<string, number> = {};
    
    // Initialize missing values counter
    columns.forEach(column => {
      missingValues[column] = 0;
    });
    
    // Process each record
    records.forEach((record: any) => {
      columns.forEach(column => {
        const value = record[column];
        
        // Count missing values
        if (value === undefined || value === null || value === '') {
          missingValues[column]++;
        }
        
        // Determine if the column is numeric or categorical
        if (!isNaN(Number(value)) && value !== '') {
          // Numeric column
          if (!numericStats[column]) {
            numericStats[column] = {
              sum: 0,
              count: 0,
              min: Infinity,
              max: -Infinity,
              values: [],
            };
          }
          
          const numValue = Number(value);
          numericStats[column].sum += numValue;
          numericStats[column].count++;
          numericStats[column].min = Math.min(numericStats[column].min, numValue);
          numericStats[column].max = Math.max(numericStats[column].max, numValue);
          numericStats[column].values.push(numValue);
        } else {
          // Categorical column
          if (!categoricalStats[column]) {
            categoricalStats[column] = {
              valueCounts: {},
              uniqueValues: new Set(),
            };
          }
          
          if (value !== '') {
            categoricalStats[column].valueCounts[value] = (categoricalStats[column].valueCounts[value] || 0) + 1;
            categoricalStats[column].uniqueValues.add(value);
          }
        }
      });
    });
    
    // Calculate final statistics for numeric columns
    const finalNumericStats: Record<string, any> = {};
    Object.keys(numericStats).forEach(column => {
      const stats = numericStats[column];
      const mean = stats.sum / stats.count;
      
      // Calculate standard deviation
      const variance = stats.values.reduce((acc: number, val: number) => {
        return acc + Math.pow(val - mean, 2);
      }, 0) / stats.count;
      const std = Math.sqrt(variance);
      
      // Calculate median
      const sortedValues = [...stats.values].sort((a, b) => a - b);
      const median = sortedValues.length % 2 === 0
        ? (sortedValues[sortedValues.length / 2 - 1] + sortedValues[sortedValues.length / 2]) / 2
        : sortedValues[Math.floor(sortedValues.length / 2)];
      
      finalNumericStats[column] = {
        mean,
        median,
        min: stats.min,
        max: stats.max,
        std,
      };
    });
    
    // Calculate final statistics for categorical columns
    const finalCategoricalStats: Record<string, any> = {};
    Object.keys(categoricalStats).forEach(column => {
      const stats = categoricalStats[column];
      
      // Get top values
      const topValues = Object.entries(stats.valueCounts)
        .sort((a, b) => (b[1] as number) - (a[1] as number))
        .slice(0, 5)
        .map(([value, count]) => ({ value, count }));
      
      finalCategoricalStats[column] = {
        uniqueValues: stats.uniqueValues.size,
        topValues,
      };
    });
    
    return NextResponse.json({
      numericStats: finalNumericStats,
      categoricalStats: finalCategoricalStats,
      missingValues,
    });
  } catch (error) {
    console.error('Error fetching dataset stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dataset stats' },
      { status: 500 }
    );
  }
} 