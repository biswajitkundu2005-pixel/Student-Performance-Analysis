"""
Student Performance Analysis - Linear Regression
Focus: Predict Math Score using Multiple Features
Tools: Python, Scikit-learn
"""

import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
import matplotlib.pyplot as plt

# Load data
df = pd.read_csv('data/StudentsPerformance.csv')

print("=" * 60)
print("LINEAR REGRESSION - MATH SCORE PREDICTION")
print("=" * 60)

# Prepare features
print("\n1. FEATURE ENGINEERING")

# Encode categorical variables
df['gender_encoded'] = df['gender'].map({'male': 1, 'female': 0})
df['lunch_encoded'] = df['lunch'].map({'standard': 1, 'free/reduced': 0})
df['test_prep_encoded'] = df['test preparation course'].map({'completed': 1, 'none': 0})

edu_map = {
    'some high school': 0,
    'high school': 1,
    'some college': 2,
    "associate's degree": 3,
    "bachelor's degree": 4,
    "master's degree": 5
}
df['parental_edu_encoded'] = df['parental level of education'].map(edu_map)

print("Features encoded successfully")
print(f"Total records: {len(df)}")

# Select features and target
X = df[['reading score', 'writing score', 'gender_encoded', 
        'parental_edu_encoded', 'lunch_encoded', 'test_prep_encoded']]
y = df['math score']

print(f"\nFeatures: {list(X.columns)}")
print(f"Target: math score")

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print(f"\nTraining set: {len(X_train)} samples")
print(f"Test set: {len(X_test)} samples")

# Train model
print("\n2. TRAINING LINEAR REGRESSION MODEL")
model = LinearRegression()
model.fit(X_train, y_train)

# Make predictions
y_pred_train = model.predict(X_train)
y_pred_test = model.predict(X_test)

# Evaluate model
print("\n3. MODEL EVALUATION")
print("\nTraining Set Performance:")
print(f"  R² Score: {r2_score(y_train, y_pred_train):.4f}")
print(f"  RMSE: {np.sqrt(mean_squared_error(y_train, y_pred_train)):.4f}")
print(f"  MAE: {mean_absolute_error(y_train, y_pred_train):.4f}")

print("\nTest Set Performance:")
print(f"  R² Score: {r2_score(y_test, y_pred_test):.4f}")
print(f"  RMSE: {np.sqrt(mean_squared_error(y_test, y_pred_test)):.4f}")
print(f"  MAE: {mean_absolute_error(y_test, y_pred_test):.4f}")

# Feature importance
print("\n4. FEATURE IMPORTANCE (Coefficients)")
for feature, coef in zip(X.columns, model.coef_):
    print(f"  {feature}: {coef:.4f}")
print(f"  Intercept: {model.intercept_:.4f}")

# Identify key performance factors
print("\n5. KEY PERFORMANCE FACTORS")
feature_importance = pd.DataFrame({
    'Feature': X.columns,
    'Coefficient': np.abs(model.coef_)
}).sort_values('Coefficient', ascending=False)

print("\nTop factors affecting math score:")
for idx, row in feature_importance.iterrows():
    print(f"  {row['Feature']}: {row['Coefficient']:.4f}")

# Visualizations
print("\n6. GENERATING VISUALIZATIONS...")

fig, axes = plt.subplots(2, 2, figsize=(14, 10))

# Actual vs Predicted
axes[0, 0].scatter(y_test, y_pred_test, alpha=0.5, color='steelblue')
axes[0, 0].plot([y_test.min(), y_test.max()], [y_test.min(), y_test.max()], 'r--', lw=2)
axes[0, 0].set_xlabel('Actual Math Score')
axes[0, 0].set_ylabel('Predicted Math Score')
axes[0, 0].set_title('Actual vs Predicted Math Scores')
axes[0, 0].grid(True, alpha=0.3)

# Residuals
residuals = y_test - y_pred_test
axes[0, 1].scatter(y_pred_test, residuals, alpha=0.5, color='coral')
axes[0, 1].axhline(y=0, color='r', linestyle='--', lw=2)
axes[0, 1].set_xlabel('Predicted Math Score')
axes[0, 1].set_ylabel('Residuals')
axes[0, 1].set_title('Residual Plot')
axes[0, 1].grid(True, alpha=0.3)

# Feature importance
axes[1, 0].barh(feature_importance['Feature'], feature_importance['Coefficient'], color='teal')
axes[1, 0].set_xlabel('Absolute Coefficient Value')
axes[1, 0].set_title('Feature Importance')
axes[1, 0].grid(True, alpha=0.3, axis='x')

# Prediction error distribution
axes[1, 1].hist(residuals, bins=30, color='purple', alpha=0.7, edgecolor='black')
axes[1, 1].set_xlabel('Prediction Error')
axes[1, 1].set_ylabel('Frequency')
axes[1, 1].set_title('Prediction Error Distribution')
axes[1, 1].grid(True, alpha=0.3, axis='y')

plt.tight_layout()
plt.savefig('outputs/regression_analysis.png', dpi=300, bbox_inches='tight')
print("✓ Saved: outputs/regression_analysis.png")

# Save predictions to CSV
results_df = pd.DataFrame({
    'Actual': y_test,
    'Predicted': y_pred_test,
    'Error': residuals
})
results_df.to_csv('outputs/predictions.csv', index=False)
print("✓ Saved: outputs/predictions.csv")

print("\n" + "=" * 60)
print("REGRESSION ANALYSIS COMPLETE")
print("=" * 60)
