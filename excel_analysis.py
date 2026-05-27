"""
Student Performance Analysis - Excel Export
Focus: Create Excel workbook with analysis results
Tools: Python, Pandas, OpenPyXL
"""

import pandas as pd
import numpy as np
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.chart import BarChart, PieChart, LineChart, Reference
from sklearn.linear_model import LinearRegression

# Load data
df = pd.read_csv('data/StudentsPerformance.csv')

print("=" * 60)
print("EXCEL ANALYSIS EXPORT")
print("=" * 60)

# Create Excel writer
excel_file = 'excel/student_analysis.xlsx'
writer = pd.ExcelWriter(excel_file, engine='openpyxl')

# Sheet 1: Raw Data
print("\n1. Exporting raw data...")
df.to_excel(writer, sheet_name='Raw Data', index=False)

# Sheet 2: Statistical Summary
print("2. Creating statistical summary...")
summary_df = df[['math score', 'reading score', 'writing score']].describe()
summary_df.to_excel(writer, sheet_name='Statistics')

# Sheet 3: Gender Analysis
print("3. Analyzing gender-based performance...")
gender_stats = df.groupby('gender')[['math score', 'reading score', 'writing score']].agg(['mean', 'std', 'min', 'max'])
gender_stats.to_excel(writer, sheet_name='Gender Analysis')

# Sheet 4: Test Prep Analysis
print("4. Analyzing test preparation impact...")
test_prep_stats = df.groupby('test preparation course')[['math score', 'reading score', 'writing score']].agg(['mean', 'count'])
test_prep_stats.to_excel(writer, sheet_name='Test Prep Analysis')

# Sheet 5: Parental Education Analysis
print("5. Analyzing parental education impact...")
parent_edu_stats = df.groupby('parental level of education')[['math score', 'reading score', 'writing score']].mean()
parent_edu_stats.to_excel(writer, sheet_name='Parental Education')

# Sheet 6: Correlation Matrix
print("6. Creating correlation matrix...")
correlation = df[['math score', 'reading score', 'writing score']].corr()
correlation.to_excel(writer, sheet_name='Correlation')

# Sheet 7: Regression Results
print("7. Running regression analysis...")

# Encode features
df['gender_encoded'] = df['gender'].map({'male': 1, 'female': 0})
df['lunch_encoded'] = df['lunch'].map({'standard': 1, 'free/reduced': 0})
df['test_prep_encoded'] = df['test preparation course'].map({'completed': 1, 'none': 0})

edu_map = {
    'some high school': 0, 'high school': 1, 'some college': 2,
    "associate's degree": 3, "bachelor's degree": 4, "master's degree": 5
}
df['parental_edu_encoded'] = df['parental level of education'].map(edu_map)

# Train model
X = df[['reading score', 'writing score', 'gender_encoded', 
        'parental_edu_encoded', 'lunch_encoded', 'test_prep_encoded']]
y = df['math score']

model = LinearRegression()
model.fit(X, y)

# Predictions
df['predicted_math'] = model.predict(X)
df['prediction_error'] = df['math score'] - df['predicted_math']

# Export predictions
predictions_df = df[['gender', 'math score', 'reading score', 'writing score', 
                     'predicted_math', 'prediction_error']]
predictions_df.to_excel(writer, sheet_name='Predictions', index=False)

# Model coefficients
coef_df = pd.DataFrame({
    'Feature': X.columns,
    'Coefficient': model.coef_
})
coef_df.to_excel(writer, sheet_name='Model Coefficients', index=False)

# Sheet 8: Risk Analysis
print("8. Identifying at-risk students...")
df['average_score'] = (df['math score'] + df['reading score'] + df['writing score']) / 3
df['at_risk'] = df['average_score'] < 40

risk_df = df[df['at_risk']][['gender', 'math score', 'reading score', 'writing score', 'average_score']]
risk_df.to_excel(writer, sheet_name='At Risk Students', index=False)

# Save workbook
writer.close()

print(f"\n✓ Excel file created: {excel_file}")

# Format the Excel file
print("\n9. Formatting Excel workbook...")
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter

wb = load_workbook(excel_file)

# Apply formatting to each sheet
for sheet_name in wb.sheetnames:
    ws = wb[sheet_name]
    
    # Header formatting
    header_fill = PatternFill(start_color="4F46E5", end_color="4F46E5", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF", size=11)
    
    # Format first row
    for col in range(1, ws.max_column + 1):
        cell = ws.cell(row=1, column=col)
        if cell.value:
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal='center', vertical='center')
    
    # Auto-adjust column widths
    for col in range(1, ws.max_column + 1):
        max_length = 0
        for row in range(1, min(ws.max_row + 1, 100)):  # Check first 100 rows
            cell = ws.cell(row=row, column=col)
            try:
                if cell.value:
                    max_length = max(max_length, len(str(cell.value)))
            except:
                pass
        adjusted_width = min(max_length + 2, 50)
        ws.column_dimensions[get_column_letter(col)].width = adjusted_width

wb.save(excel_file)

print(f"✓ Formatting applied")

print("\n" + "=" * 60)
print("EXCEL ANALYSIS COMPLETE")
print("=" * 60)
print(f"\nOpen the file: {excel_file}")
