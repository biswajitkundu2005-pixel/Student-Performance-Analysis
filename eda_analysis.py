"""
Student Performance Analysis - Exploratory Data Analysis (EDA)
Focus: Regression + EDA
Tools: Python, Pandas, Matplotlib, Seaborn
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score

# Load data
df = pd.read_csv('data/StudentsPerformance.csv')

print("=" * 60)
print("STUDENT PERFORMANCE ANALYSIS - EDA")
print("=" * 60)

# Basic info
print("\n1. DATASET OVERVIEW")
print(f"Total Students: {len(df)}")
print(f"Columns: {list(df.columns)}")
print(f"\nFirst 5 rows:")
print(df.head())

# Statistical summary
print("\n2. STATISTICAL SUMMARY")
print(df.describe())

# Gender-based performance analysis
print("\n3. GENDER-BASED PERFORMANCE ANALYSIS")
gender_stats = df.groupby('gender')[['math score', 'reading score', 'writing score']].mean()
print(gender_stats)

# Correlation analysis
print("\n4. CORRELATION BETWEEN SUBJECTS")
correlation = df[['math score', 'reading score', 'writing score']].corr()
print(correlation)

# Test preparation impact
print("\n5. TEST PREPARATION COURSE IMPACT")
test_prep_stats = df.groupby('test preparation course')[['math score', 'reading score', 'writing score']].mean()
print(test_prep_stats)

# Lunch type impact
print("\n6. LUNCH TYPE IMPACT")
lunch_stats = df.groupby('lunch')[['math score', 'reading score', 'writing score']].mean()
print(lunch_stats)

# Parental education impact
print("\n7. PARENTAL EDUCATION IMPACT")
parent_edu_stats = df.groupby('parental level of education')[['math score', 'reading score', 'writing score']].mean()
print(parent_edu_stats)

# Create visualizations
print("\n8. GENERATING VISUALIZATIONS...")

# Set style
sns.set_style("whitegrid")
plt.figure(figsize=(15, 10))

# 1. Gender-based performance
plt.subplot(2, 3, 1)
gender_stats.plot(kind='bar', ax=plt.gca())
plt.title('Average Scores by Gender')
plt.ylabel('Score')
plt.xticks(rotation=0)
plt.legend(title='Subject')

# 2. Correlation heatmap
plt.subplot(2, 3, 2)
sns.heatmap(correlation, annot=True, cmap='coolwarm', center=0, square=True)
plt.title('Correlation Between Subjects')

# 3. Score distribution
plt.subplot(2, 3, 3)
df[['math score', 'reading score', 'writing score']].hist(bins=20, ax=plt.gca(), alpha=0.7)
plt.title('Score Distribution')
plt.xlabel('Score')
plt.ylabel('Frequency')

# 4. Test prep impact
plt.subplot(2, 3, 4)
test_prep_stats.plot(kind='bar', ax=plt.gca())
plt.title('Test Preparation Course Impact')
plt.ylabel('Score')
plt.xticks(rotation=0)

# 5. Lunch type impact
plt.subplot(2, 3, 5)
lunch_stats.plot(kind='bar', ax=plt.gca())
plt.title('Lunch Type Impact')
plt.ylabel('Score')
plt.xticks(rotation=45)

# 6. Parental education impact
plt.subplot(2, 3, 6)
parent_edu_stats['math score'].plot(kind='bar', ax=plt.gca(), color='steelblue')
plt.title('Parental Education Impact on Math')
plt.ylabel('Math Score')
plt.xticks(rotation=45, ha='right')

plt.tight_layout()
plt.savefig('outputs/eda_analysis.png', dpi=300, bbox_inches='tight')
print("✓ Saved: outputs/eda_analysis.png")

print("\n" + "=" * 60)
print("EDA ANALYSIS COMPLETE")
print("=" * 60)
