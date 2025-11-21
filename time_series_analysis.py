"""
Time Series Analysis - Homework 3
ASDS6381 - Trend Model Fitting

This script performs OLS regression analysis (linear, quadratic, cubic) 
on two datasets and exports results to Excel.
"""

import pandas as pd
import numpy as np
import statsmodels.api as sm
from openpyxl import Workbook
from openpyxl.utils.dataframe import dataframe_to_rows

# ============================================================================
# QUESTION 1 DATA
# ============================================================================
question1_data = {
    't': [1920, 1921, 1922, 1923, 1924, 1925, 1926, 1927, 1928, 1929],
    'x_t': [40.00, 40.05, 40.40, 41.35, 43.20, 46.25, 50.80, 57.15, 65.60, 76.45]
}

# ============================================================================
# QUESTION 2 DATA
# ============================================================================
question2_data = {
    't': [1920, 1921, 1922, 1923, 1924, 1925, 1926, 1927, 1928, 1929],
    'm_t': [0, 0.05, 0.4, 1.35, 3.2, 6.25, 10.8, 17.15, 25.6, 36.45],
    's_t': [40, 20, 40, 20, 40, 20, 40, 20, 40, 20],
    'x_t': [40.00, 20.05, 40.40, 21.35, 43.20, 26.25, 50.80, 37.15, 65.60, 56.45]
}

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def fit_linear_model(t, y):
    """
    Fit OLS linear trend model: m_t = β₀ + β₁*t
    
    Parameters:
    -----------
    t : array-like
        Time values
    y : array-like
        Dependent variable
        
    Returns:
    --------
    dict : Dictionary containing model results
    """
    # Create design matrix with constant
    X = sm.add_constant(t)
    
    # Fit OLS model
    model = sm.OLS(y, X)
    results = model.fit()
    
    # Extract statistics
    fitted_values = results.fittedvalues
    residuals = results.resid
    sse = np.sum(residuals**2)
    r_squared = results.rsquared
    adj_r_squared = results.rsquared_adj
    
    # Get coefficients
    coefficients = results.params
    p_values = results.pvalues
    
    return {
        'model': results,
        'fitted_values': fitted_values,
        'residuals': residuals,
        'sse': sse,
        'r_squared': r_squared,
        'adj_r_squared': adj_r_squared,
        'coefficients': coefficients,
        'p_values': p_values,
        'summary': results.summary()
    }

def fit_quadratic_model(t, y):
    """
    Fit OLS quadratic trend model: m_t = β₀ + β₁*t + β₂*t²
    
    Parameters:
    -----------
    t : array-like
        Time values
    y : array-like
        Dependent variable
        
    Returns:
    --------
    dict : Dictionary containing model results
    """
    # Create design matrix with constant, t, and t²
    t_squared = t**2
    X = np.column_stack([np.ones(len(t)), t, t_squared])
    
    # Fit OLS model
    model = sm.OLS(y, X)
    results = model.fit()
    
    # Extract statistics
    fitted_values = results.fittedvalues
    residuals = results.resid
    sse = np.sum(residuals**2)
    r_squared = results.rsquared
    adj_r_squared = results.rsquared_adj
    
    # Get coefficients
    coefficients = results.params
    p_values = results.pvalues
    
    return {
        'model': results,
        'fitted_values': fitted_values,
        'residuals': residuals,
        'sse': sse,
        'r_squared': r_squared,
        'adj_r_squared': adj_r_squared,
        'coefficients': coefficients,
        'p_values': p_values,
        'summary': results.summary()
    }

def fit_cubic_model(t, y):
    """
    Fit OLS cubic trend model: m_t = β₀ + β₁*t + β₂*t² + β₃*t³
    
    Parameters:
    -----------
    t : array-like
        Time values
    y : array-like
        Dependent variable
        
    Returns:
    --------
    dict : Dictionary containing model results
    """
    # Create design matrix with constant, t, t², and t³
    t_squared = t**2
    t_cubed = t**3
    X = np.column_stack([np.ones(len(t)), t, t_squared, t_cubed])
    
    # Fit OLS model
    model = sm.OLS(y, X)
    results = model.fit()
    
    # Extract statistics
    fitted_values = results.fittedvalues
    residuals = results.resid
    sse = np.sum(residuals**2)
    r_squared = results.rsquared
    adj_r_squared = results.rsquared_adj
    
    # Get coefficients
    coefficients = results.params
    p_values = p_values = results.pvalues
    
    return {
        'model': results,
        'fitted_values': fitted_values,
        'residuals': residuals,
        'sse': sse,
        'r_squared': r_squared,
        'adj_r_squared': adj_r_squared,
        'coefficients': coefficients,
        'p_values': p_values,
        'summary': results.summary()
    }

def create_model_sheet(t, y, fitted_values, residuals, coefficients, p_values, 
                       sse, r_squared, adj_r_squared, model_type, y_label='x_t'):
    """
    Create a DataFrame for a single model to be exported to Excel
    
    Parameters:
    -----------
    t : array-like
        Time values
    y : array-like
        Original dependent variable values
    fitted_values : array-like
        Fitted values from the model
    residuals : array-like
        Residuals from the model
    coefficients : array-like
        Model coefficients
    p_values : array-like
        P-values for coefficients
    sse : float
        Sum of squared errors
    r_squared : float
        R-squared value
    adj_r_squared : float
        Adjusted R-squared value
    model_type : str
        Type of model ('Linear', 'Quadratic', 'Cubic')
    y_label : str
        Label for the dependent variable
        
    Returns:
    --------
    DataFrame : Pandas DataFrame ready for Excel export
    """
    # Create main data table
    df = pd.DataFrame({
        't': t,
        y_label: y,
        'Fitted_Values': fitted_values,
        'Residuals': residuals
    })
    
    # Add empty rows for separation
    empty_row = pd.DataFrame([['' for _ in range(df.shape[1])]], columns=df.columns)
    df = pd.concat([df, empty_row, empty_row], ignore_index=True)
    
    # Add model statistics
    stats_start = len(df)
    
    # Coefficients section
    coef_labels = []
    if model_type == 'Linear':
        coef_labels = ['β₀ (Intercept)', 'β₁ (t)']
    elif model_type == 'Quadratic':
        coef_labels = ['β₀ (Intercept)', 'β₁ (t)', 'β₂ (t²)']
    elif model_type == 'Cubic':
        coef_labels = ['β₀ (Intercept)', 'β₁ (t)', 'β₂ (t²)', 'β₃ (t³)']
    
    for i, (label, coef, pval) in enumerate(zip(coef_labels, coefficients, p_values)):
        row_data = {df.columns[0]: label, df.columns[1]: coef, 
                   df.columns[2]: f'p-value: {pval}', df.columns[3]: ''}
        df = pd.concat([df, pd.DataFrame([row_data])], ignore_index=True)
    
    # Add empty row
    df = pd.concat([df, empty_row], ignore_index=True)
    
    # Add model fit statistics
    stats_data = [
        {df.columns[0]: 'SSE', df.columns[1]: sse, df.columns[2]: '', df.columns[3]: ''},
        {df.columns[0]: 'R²', df.columns[1]: r_squared, df.columns[2]: '', df.columns[3]: ''},
        {df.columns[0]: 'Adjusted R²', df.columns[1]: adj_r_squared, df.columns[2]: '', df.columns[3]: ''}
    ]
    
    for stat in stats_data:
        df = pd.concat([df, pd.DataFrame([stat])], ignore_index=True)
    
    return df

def create_comparison_sheet(linear_results, quadratic_results, cubic_results):
    """
    Create a comparison DataFrame for all three models
    
    Parameters:
    -----------
    linear_results : dict
        Results dictionary from linear model
    quadratic_results : dict
        Results dictionary from quadratic model
    cubic_results : dict
        Results dictionary from cubic model
        
    Returns:
    --------
    DataFrame : Comparison table
    """
    comparison_data = {
        'Model': ['Linear', 'Quadratic', 'Cubic'],
        'SSE': [linear_results['sse'], quadratic_results['sse'], cubic_results['sse']],
        'R²': [linear_results['r_squared'], quadratic_results['r_squared'], cubic_results['r_squared']],
        'Adjusted R²': [linear_results['adj_r_squared'], quadratic_results['adj_r_squared'], 
                       cubic_results['adj_r_squared']],
        'Number of Parameters': [2, 3, 4]
    }
    
    df = pd.DataFrame(comparison_data)
    
    # Determine best model
    best_adj_r2_idx = df['Adjusted R²'].idxmax()
    best_sse_idx = df['SSE'].idxmin()
    
    # Add empty rows and conclusion
    empty_row = pd.DataFrame([['' for _ in range(df.shape[1])]], columns=df.columns)
    df = pd.concat([df, empty_row, empty_row], ignore_index=True)
    
    conclusion_rows = [
        {df.columns[0]: 'Best Model by Adjusted R²', df.columns[1]: df.loc[best_adj_r2_idx, 'Model'],
         df.columns[2]: '', df.columns[3]: '', df.columns[4]: ''},
        {df.columns[0]: 'Best Model by SSE', df.columns[1]: df.loc[best_sse_idx, 'Model'],
         df.columns[2]: '', df.columns[3]: '', df.columns[4]: ''}
    ]
    
    for row in conclusion_rows:
        df = pd.concat([df, pd.DataFrame([row])], ignore_index=True)
    
    # Add coefficient significance summary
    df = pd.concat([df, empty_row, empty_row], ignore_index=True)
    
    sig_header = {df.columns[0]: 'Coefficient Significance (p < 0.05)', df.columns[1]: '',
                  df.columns[2]: '', df.columns[3]: '', df.columns[4]: ''}
    df = pd.concat([df, pd.DataFrame([sig_header])], ignore_index=True)
    
    # Check significance for each model
    alpha = 0.05
    
    for model_name, results in [('Linear', linear_results), 
                                 ('Quadratic', quadratic_results), 
                                 ('Cubic', cubic_results)]:
        sig_coeffs = []
        coef_names = []
        
        if model_name == 'Linear':
            coef_names = ['β₀', 'β₁']
        elif model_name == 'Quadratic':
            coef_names = ['β₀', 'β₁', 'β₂']
        else:
            coef_names = ['β₀', 'β₁', 'β₂', 'β₃']
        
        for i, (name, pval) in enumerate(zip(coef_names, results['p_values'])):
            if pval < alpha:
                sig_coeffs.append(f"{name} (p={pval:.6f})")
        
        sig_row = {df.columns[0]: f'{model_name}:', 
                   df.columns[1]: ', '.join(sig_coeffs) if sig_coeffs else 'None',
                   df.columns[2]: '', df.columns[3]: '', df.columns[4]: ''}
        df = pd.concat([df, pd.DataFrame([sig_row])], ignore_index=True)
    
    return df

# ============================================================================
# MAIN ANALYSIS
# ============================================================================

def main():
    """
    Main function to perform all analyses and export to Excel
    """
    print("="*80)
    print("Time Series Analysis - Homework 3")
    print("="*80)
    
    # ========================================================================
    # QUESTION 1 ANALYSIS
    # ========================================================================
    print("\n[1/2] Processing Question 1...")
    
    df_q1 = pd.DataFrame(question1_data)
    t_q1 = np.array(df_q1['t'])
    y_q1 = np.array(df_q1['x_t'])
    
    # Fit models
    print("  - Fitting Linear Model...")
    q1_linear = fit_linear_model(t_q1, y_q1)
    
    print("  - Fitting Quadratic Model...")
    q1_quadratic = fit_quadratic_model(t_q1, y_q1)
    
    print("  - Fitting Cubic Model...")
    q1_cubic = fit_cubic_model(t_q1, y_q1)
    
    # Create DataFrames for each model
    print("  - Creating Excel sheets...")
    q1_linear_df = create_model_sheet(
        t_q1, y_q1, q1_linear['fitted_values'], q1_linear['residuals'],
        q1_linear['coefficients'], q1_linear['p_values'],
        q1_linear['sse'], q1_linear['r_squared'], q1_linear['adj_r_squared'],
        'Linear', 'x_t'
    )
    
    q1_quadratic_df = create_model_sheet(
        t_q1, y_q1, q1_quadratic['fitted_values'], q1_quadratic['residuals'],
        q1_quadratic['coefficients'], q1_quadratic['p_values'],
        q1_quadratic['sse'], q1_quadratic['r_squared'], q1_quadratic['adj_r_squared'],
        'Quadratic', 'x_t'
    )
    
    q1_cubic_df = create_model_sheet(
        t_q1, y_q1, q1_cubic['fitted_values'], q1_cubic['residuals'],
        q1_cubic['coefficients'], q1_cubic['p_values'],
        q1_cubic['sse'], q1_cubic['r_squared'], q1_cubic['adj_r_squared'],
        'Cubic', 'x_t'
    )
    
    # Create comparison sheet
    q1_comparison_df = create_comparison_sheet(q1_linear, q1_quadratic, q1_cubic)
    
    print("  ✓ Question 1 Complete")
    print(f"    - Linear Model: R² = {q1_linear['r_squared']:.6f}, Adj R² = {q1_linear['adj_r_squared']:.6f}, SSE = {q1_linear['sse']:.6f}")
    print(f"    - Quadratic Model: R² = {q1_quadratic['r_squared']:.6f}, Adj R² = {q1_quadratic['adj_r_squared']:.6f}, SSE = {q1_quadratic['sse']:.6f}")
    print(f"    - Cubic Model: R² = {q1_cubic['r_squared']:.6f}, Adj R² = {q1_cubic['adj_r_squared']:.6f}, SSE = {q1_cubic['sse']:.6f}")
    
    # ========================================================================
    # QUESTION 2 ANALYSIS
    # ========================================================================
    print("\n[2/2] Processing Question 2...")
    
    df_q2 = pd.DataFrame(question2_data)
    t_q2 = np.array(df_q2['t'])
    y_q2 = np.array(df_q2['m_t'])  # Use m_t as dependent variable for Question 2
    
    # Fit models
    print("  - Fitting Linear Model...")
    q2_linear = fit_linear_model(t_q2, y_q2)
    
    print("  - Fitting Quadratic Model...")
    q2_quadratic = fit_quadratic_model(t_q2, y_q2)
    
    print("  - Fitting Cubic Model...")
    q2_cubic = fit_cubic_model(t_q2, y_q2)
    
    # Create DataFrames for each model
    print("  - Creating Excel sheets...")
    q2_linear_df = create_model_sheet(
        t_q2, y_q2, q2_linear['fitted_values'], q2_linear['residuals'],
        q2_linear['coefficients'], q2_linear['p_values'],
        q2_linear['sse'], q2_linear['r_squared'], q2_linear['adj_r_squared'],
        'Linear', 'm_t'
    )
    
    q2_quadratic_df = create_model_sheet(
        t_q2, y_q2, q2_quadratic['fitted_values'], q2_quadratic['residuals'],
        q2_quadratic['coefficients'], q2_quadratic['p_values'],
        q2_quadratic['sse'], q2_quadratic['r_squared'], q2_quadratic['adj_r_squared'],
        'Quadratic', 'm_t'
    )
    
    q2_cubic_df = create_model_sheet(
        t_q2, y_q2, q2_cubic['fitted_values'], q2_cubic['residuals'],
        q2_cubic['coefficients'], q2_cubic['p_values'],
        q2_cubic['sse'], q2_cubic['r_squared'], q2_cubic['adj_r_squared'],
        'Cubic', 'm_t'
    )
    
    # Create comparison sheet
    q2_comparison_df = create_comparison_sheet(q2_linear, q2_quadratic, q2_cubic)
    
    print("  ✓ Question 2 Complete")
    print(f"    - Linear Model: R² = {q2_linear['r_squared']:.6f}, Adj R² = {q2_linear['adj_r_squared']:.6f}, SSE = {q2_linear['sse']:.6f}")
    print(f"    - Quadratic Model: R² = {q2_quadratic['r_squared']:.6f}, Adj R² = {q2_quadratic['adj_r_squared']:.6f}, SSE = {q2_quadratic['sse']:.6f}")
    print(f"    - Cubic Model: R² = {q2_cubic['r_squared']:.6f}, Adj R² = {q2_cubic['adj_r_squared']:.6f}, SSE = {q2_cubic['sse']:.6f}")
    
    # ========================================================================
    # EXPORT TO EXCEL
    # ========================================================================
    print("\n[3/3] Exporting to Excel...")
    
    excel_filename = "ASDS6381_HW3_Solutions.xlsx"
    
    with pd.ExcelWriter(excel_filename, engine='openpyxl') as writer:
        # Question 1 sheets
        q1_linear_df.to_excel(writer, sheet_name='Question1_Linear', index=False)
        q1_quadratic_df.to_excel(writer, sheet_name='Question1_Quadratic', index=False)
        q1_cubic_df.to_excel(writer, sheet_name='Question1_Cubic', index=False)
        q1_comparison_df.to_excel(writer, sheet_name='Question1_ModelComparison', index=False)
        
        # Question 2 sheets
        q2_linear_df.to_excel(writer, sheet_name='Question2_Linear', index=False)
        q2_quadratic_df.to_excel(writer, sheet_name='Question2_Quadratic', index=False)
        q2_cubic_df.to_excel(writer, sheet_name='Question2_Cubic', index=False)
        q2_comparison_df.to_excel(writer, sheet_name='Question2_ModelComparison', index=False)
    
    print(f"  ✓ Excel file created: {excel_filename}")
    
    # ========================================================================
    # PRINT DETAILED SUMMARIES
    # ========================================================================
    print("\n" + "="*80)
    print("DETAILED MODEL SUMMARIES")
    print("="*80)
    
    print("\n" + "-"*80)
    print("QUESTION 1 - LINEAR MODEL")
    print("-"*80)
    print(q1_linear['summary'])
    
    print("\n" + "-"*80)
    print("QUESTION 1 - QUADRATIC MODEL")
    print("-"*80)
    print(q1_quadratic['summary'])
    
    print("\n" + "-"*80)
    print("QUESTION 1 - CUBIC MODEL")
    print("-"*80)
    print(q1_cubic['summary'])
    
    print("\n" + "-"*80)
    print("QUESTION 2 - LINEAR MODEL")
    print("-"*80)
    print(q2_linear['summary'])
    
    print("\n" + "-"*80)
    print("QUESTION 2 - QUADRATIC MODEL")
    print("-"*80)
    print(q2_quadratic['summary'])
    
    print("\n" + "-"*80)
    print("QUESTION 2 - CUBIC MODEL")
    print("-"*80)
    print(q2_cubic['summary'])
    
    print("\n" + "="*80)
    print("ANALYSIS COMPLETE!")
    print("="*80)
    print(f"\nExcel file '{excel_filename}' has been created successfully.")
    print("\nAll sheets included:")
    print("  1. Question1_Linear")
    print("  2. Question1_Quadratic")
    print("  3. Question1_Cubic")
    print("  4. Question1_ModelComparison")
    print("  5. Question2_Linear")
    print("  6. Question2_Quadratic")
    print("  7. Question2_Cubic")
    print("  8. Question2_ModelComparison")
    print("\n" + "="*80)

if __name__ == "__main__":
    main()

