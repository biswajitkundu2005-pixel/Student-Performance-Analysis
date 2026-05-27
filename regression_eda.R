# Student Performance Analysis - R Script
# Focus: Regression + EDA
# Tools: R, ggplot2, dplyr

# Load required libraries
library(ggplot2)
library(dplyr)
library(corrplot)
library(gridExtra)

# Load data
df <- read.csv('data/StudentsPerformance.csv')

cat("============================================================\n")
cat("STUDENT PERFORMANCE ANALYSIS - R\n")
cat("============================================================\n")

# 1. Dataset Overview
cat("\n1. DATASET OVERVIEW\n")
cat(sprintf("Total Students: %d\n", nrow(df)))
cat(sprintf("Columns: %s\n", paste(colnames(df), collapse=", ")))
cat("\nFirst 5 rows:\n")
print(head(df, 5))

# 2. Statistical Summary
cat("\n2. STATISTICAL SUMMARY\n")
print(summary(df))

# 3. Gender-based Performance Analysis
cat("\n3. GENDER-BASED PERFORMANCE ANALYSIS\n")
gender_stats <- df %>%
  group_by(gender) %>%
  summarise(
    avg_math = mean(math.score),
    avg_reading = mean(reading.score),
    avg_writing = mean(writing.score)
  )
print(gender_stats)

# 4. Correlation Analysis
cat("\n4. CORRELATION BETWEEN SUBJECTS\n")
score_cols <- df[, c('math.score', 'reading.score', 'writing.score')]
correlation <- cor(score_cols)
print(correlation)

# 5. Test Preparation Impact
cat("\n5. TEST PREPARATION COURSE IMPACT\n")
test_prep_stats <- df %>%
  group_by(test.preparation.course) %>%
  summarise(
    avg_math = mean(math.score),
    avg_reading = mean(reading.score),
    avg_writing = mean(writing.score)
  )
print(test_prep_stats)

# 6. Linear Regression Model
cat("\n6. LINEAR REGRESSION MODEL\n")

# Encode categorical variables
df$gender_encoded <- ifelse(df$gender == 'male', 1, 0)
df$lunch_encoded <- ifelse(df$lunch == 'standard', 1, 0)
df$test_prep_encoded <- ifelse(df$test.preparation.course == 'completed', 1, 0)

# Build model
model <- lm(math.score ~ reading.score + writing.score + gender_encoded + 
            lunch_encoded + test_prep_encoded, data = df)

# Model summary
cat("\nModel Summary:\n")
print(summary(model))

# Predictions
df$predicted_math <- predict(model, df)
df$residuals <- df$math.score - df$predicted_math

# Model performance
rmse <- sqrt(mean(df$residuals^2))
mae <- mean(abs(df$residuals))
r_squared <- summary(model)$r.squared

cat("\nModel Performance:\n")
cat(sprintf("  R² Score: %.4f\n", r_squared))
cat(sprintf("  RMSE: %.4f\n", rmse))
cat(sprintf("  MAE: %.4f\n", mae))

# 7. Key Performance Factors
cat("\n7. KEY PERFORMANCE FACTORS\n")
coefficients <- summary(model)$coefficients
cat("\nCoefficients (sorted by absolute value):\n")
coef_df <- data.frame(
  Feature = rownames(coefficients),
  Coefficient = coefficients[, 1],
  Abs_Coefficient = abs(coefficients[, 1])
)
coef_df <- coef_df[order(-coef_df$Abs_Coefficient), ]
print(coef_df)

# 8. Generate Visualizations
cat("\n8. GENERATING VISUALIZATIONS...\n")

# Create output directory if it doesn't exist
dir.create('outputs', showWarnings = FALSE)

# Plot 1: Gender-based performance
p1 <- ggplot(df, aes(x = gender, y = math.score, fill = gender)) +
  geom_boxplot() +
  labs(title = "Math Score by Gender", x = "Gender", y = "Math Score") +
  theme_minimal() +
  scale_fill_brewer(palette = "Set2")

# Plot 2: Correlation heatmap
png('outputs/correlation_heatmap.png', width = 800, height = 600)
corrplot(correlation, method = "color", type = "upper", 
         addCoef.col = "black", tl.col = "black", tl.srt = 45,
         title = "Correlation Between Subjects", mar = c(0,0,1,0))
dev.off()
cat("✓ Saved: outputs/correlation_heatmap.png\n")

# Plot 3: Actual vs Predicted
p3 <- ggplot(df, aes(x = math.score, y = predicted_math)) +
  geom_point(alpha = 0.5, color = 'steelblue') +
  geom_abline(intercept = 0, slope = 1, color = 'red', linetype = 'dashed', size = 1) +
  labs(title = "Actual vs Predicted Math Scores", 
       x = "Actual Math Score", y = "Predicted Math Score") +
  theme_minimal()

# Plot 4: Test prep impact
p4 <- ggplot(df, aes(x = test.preparation.course, y = math.score, fill = test.preparation.course)) +
  geom_boxplot() +
  labs(title = "Test Preparation Impact on Math Score", 
       x = "Test Preparation", y = "Math Score") +
  theme_minimal() +
  scale_fill_brewer(palette = "Pastel1")

# Save combined plots
png('outputs/r_analysis.png', width = 1400, height = 1000)
grid.arrange(p1, p3, p4, ncol = 2)
dev.off()
cat("✓ Saved: outputs/r_analysis.png\n")

# Save results to CSV
results <- data.frame(
  Actual = df$math.score,
  Predicted = df$predicted_math,
  Residual = df$residuals
)
write.csv(results, 'outputs/r_predictions.csv', row.names = FALSE)
cat("✓ Saved: outputs/r_predictions.csv\n")

cat("\n============================================================\n")
cat("R ANALYSIS COMPLETE\n")
cat("============================================================\n")
