import React, { useState } from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  Cpu, 
  Sigma, 
  Layers, 
  CheckCircle2, 
  ShieldCheck, 
  BarChart3, 
  TrendingUp, 
  BrainCircuit,
  FileCheck2,
  Database,
  Award,
  Code2,
  Copy,
  Terminal,
  Download,
  Check,
  Sparkles,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

export const AboutModule: React.FC = () => {
  const [activeCodeTab, setActiveCodeTab] = useState<'app' | 'cleaning' | 'eda' | 'forecasting' | 'rmarkdown'>('app');
  const [copiedScript, setCopiedScript] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScript(id);
    setTimeout(() => setCopiedScript(null), 2500);
  };

  const rInstallCommand = `# Execute in R console or RStudio:
install.packages(c(
  "shiny",        # Interactive Web Application Framework
  "bslib",        # Modern Bootstrap 5 UI Theming
  "dplyr",        # Data manipulation & pipeline transformations
  "tidyr",        # Data reshaping, missing value handling
  "ggplot2",      # Grammar of Graphics data visualization
  "plotly",       # Interactive dynamic chart rendering
  "forecast",     # ARIMA, Holt-Winters exponential smoothing
  "caret",        # Machine learning classification & regression
  "corrplot",     # Pearson correlation matrix visualization
  "DT",           # Interactive paginated DataTables
  "rmarkdown",    # Automated PDF/HTML executive report rendering
  "httr2",        # HTTP client for Gemini AI API calls
  "jsonlite"      # JSON parsing and serialization
))`;

  const rShinyAppCode = `# ==============================================================================
# InsightHub AI: An AI-Driven Decision Support System (app.R)
# Capstone Project - SIMATS ENGINEERING (Saveetha Institute of Medical & Tech Sciences)
# Authors: M Shalini (192311434) & Mukesh G (192321184) | Guide: Kumerasen G
# ==============================================================================

library(shiny)
library(bslib)
library(dplyr)
library(tidyr)
library(ggplot2)
library(plotly)
library(forecast)
library(DT)
library(corrplot)

# Define Custom Modern UI Theme using bslib
custom_theme <- bs_theme(
  version = 5,
  bootswatch = "flatly",
  primary = "#187594",
  secondary = "#0f4d62",
  success = "#10b981",
  base_font = font_google("Inter")
)

ui <- navbarPage(
  title = div(
    span(style = "font-weight: 800; color: #187594;", "InsightHub AI"),
    span(style = "font-size: 11px; margin-left: 8px; background: #e0f2fe; color: #0369a1; padding: 2px 6px; border-radius: 4px;", "R DSS")
  ),
  theme = custom_theme,
  
  # Module 1: Data Ingestion & Intelligent Processing
  tabPanel("01. Data Hub & Hygiene",
    fluidRow(
      column(4,
        card(
          card_header("Data Ingestion & Hygiene Controls"),
          fileInput("file_upload", "Upload Dataset (CSV / Excel)", accept = c(".csv", ".txt")),
          selectInput("impute_method", "Missing Value Imputation Method:",
                      choices = c("Median (Robust)" = "median", "Mean" = "mean", "Mode" = "mode", "Drop Rows" = "drop")),
          actionButton("btn_clean", "Execute R Hygiene Pipeline", class = "btn-primary w-100 mt-2")
        )
      ),
      column(8,
        card(
          card_header("Cleaned Dataset Preview (dplyr / DT)"),
          DTOutput("preview_table")
        )
      )
    )
  ),
  
  # Module 2: Business Intelligence & Exploratory Analytics
  tabPanel("02. Exploratory EDA & Stats",
    fluidRow(
      column(6,
        card(
          card_header("Pearson Correlation Matrix (corrplot / stats)"),
          plotOutput("corr_plot", height = "360px")
        )
      ),
      column(6,
        card(
          card_header("Distribution Density (ggplot2)"),
          plotlyOutput("dist_plot", height = "360px")
        )
      )
    )
  ),
  
  # Module 3: Predictive Decision Support Model
  tabPanel("03. Forecasting & What-If",
    fluidRow(
      column(4,
        card(
          card_header("Holt-Winters / ARIMA Horizon Controls"),
          sliderInput("forecast_horizon", "Forecast Periods (h):", min = 4, max = 24, value = 12),
          sliderInput("price_delta", "What-If Pricing Shift (%):", min = -20, max = 30, value = 5),
          actionButton("btn_forecast", "Run R Forecast Engine", class = "btn-success w-100")
        )
      ),
      column(8,
        card(
          card_header("Econometric Forecast with 80% & 95% Confidence Bounds"),
          plotlyOutput("forecast_chart", height = "400px")
        )
      )
    )
  ),
  
  # Academic Dossier Tab
  tabPanel("About & Team",
    fluidRow(
      column(12,
        card(
          card_header("SIMATS Engineering Capstone Project Credits"),
          p(strong("Institution: "), "SIMATS ENGINEERING | SAVEETHA INSTITUTE OF MEDICAL AND TECHNICAL SCIENCES"),
          p(strong("Guided By: "), "Kumerasen G"),
          p(strong("Project Authors: "), "M Shalini (192311434) & Mukesh G (192321184)")
        )
      )
    )
  )
)

server <- function(input, output, session) {
  # Reactive raw data
  raw_df <- reactive({
    req(input$file_upload)
    read.csv(input$file_upload$datapath, stringsAsFactors = FALSE)
  })
  
  # Reactive cleaned data using dplyr/tidyr
  cleaned_df <- eventReactive(input$btn_clean, {
    df <- raw_df()
    # 1. Deduplicate
    df <- distinct(df)
    # 2. Impute numeric columns
    num_cols <- names(select_if(df, is.numeric))
    for(col in num_cols) {
      if(input$impute_method == "median") {
        med_val <- median(df[[col]], na.rm = TRUE)
        df[[col]][is.na(df[[col]])] <- med_val
      } else if(input$impute_method == "mean") {
        mean_val <- mean(df[[col]], na.rm = TRUE)
        df[[col]][is.na(df[[col]])] <- mean_val
      }
    }
    df
  }, ignoreNULL = FALSE)
  
  output$preview_table <- renderDT({
    req(cleaned_df())
    datatable(head(cleaned_df(), 20), options = list(pageLength = 6, scrollX = TRUE))
  })
  
  output$corr_plot <- renderPlot({
    df <- cleaned_df()
    req(df)
    num_data <- select_if(df, is.numeric)
    if(ncol(num_data) >= 2) {
      corr_mat <- cor(num_data, use = "pairwise.complete.obs")
      corrplot(corr_mat, method = "color", addCoef.col = "black", tl.col = "black")
    }
  })
  
  output$dist_plot <- renderPlotly({
    df <- cleaned_df()
    req(df)
    num_cols <- names(select_if(df, is.numeric))
    req(length(num_cols) > 0)
    p <- ggplot(df, aes_string(x = num_cols[1])) +
      geom_density(fill = "#187594", alpha = 0.4, color = "#187594") +
      theme_minimal() + labs(title = paste("Density of", num_cols[1]))
    ggplotly(p)
  })
  
  output$forecast_chart <- renderPlotly({
    df <- cleaned_df()
    req(df)
    num_cols <- names(select_if(df, is.numeric))
    req(length(num_cols) > 0)
    ts_data <- ts(df[[num_cols[1]]], frequency = 12)
    hw_model <- HoltWinters(ts_data, gamma = FALSE)
    fc <- forecast(hw_model, h = input$forecast_horizon)
    autoplot(fc) + theme_minimal() + labs(title = "Holt-Winters Double Exponential Smoothing", y = num_cols[1])
  })
}

shinyApp(ui, server)`;

  const rModule1CleaningCode = `# ==============================================================================
# MODULE 1: Data Acquisition & Intelligent Processing Pipeline (dplyr / tidyr)
# Project: InsightHub AI (SIMATS Engineering)
# ==============================================================================

library(dplyr)
library(tidyr)
library(readr)

# 1. Ingestion Function
ingest_dataset <- function(file_path) {
  df <- read_csv(file_path, show_col_types = FALSE)
  message("Ingested ", nrow(df), " rows and ", ncol(df), " columns.")
  return(df)
}

# 2. Tukey 1.5 * IQR Outlier Clamping / Trimming
handle_outliers_iqr <- function(df, column_name, action = c("cap", "trim")) {
  action <- match.arg(action)
  x <- df[[column_name]]
  
  if (!is.numeric(x)) return(df)
  
  q1 <- quantile(x, 0.25, na.rm = TRUE)
  q3 <- quantile(x, 0.75, na.rm = TRUE)
  iqr <- q3 - q1
  lower_bound <- q1 - 1.5 * iqr
  upper_bound <- q3 + 1.5 * iqr
  
  if (action == "cap") {
    df[[column_name]] <- pmin(pmax(x, lower_bound), upper_bound)
  } else {
    df <- df %>% filter(df[[column_name]] >= lower_bound & df[[column_name]] <= upper_bound)
  }
  return(df)
}

# 3. Missing Value Imputation Pipeline
clean_and_impute <- function(df, strategy = "median") {
  df_clean <- df %>% distinct() # Remove duplicate rows
  
  numeric_cols <- names(select_if(df_clean, is.numeric))
  
  for (col in numeric_cols) {
    if (strategy == "median") {
      fill_val <- median(df_clean[[col]], na.rm = TRUE)
    } else if (strategy == "mean") {
      fill_val <- mean(df_clean[[col]], na.rm = TRUE)
    }
    df_clean[[col]][is.na(df_clean[[col]])] <- fill_val
  }
  
  return(df_clean)
}`;

  const rModule2EdaCode = `# ==============================================================================
# MODULE 2: Business Intelligence & Predictive Analytics (stats / caret / ggplot2)
# Project: InsightHub AI (SIMATS Engineering)
# ==============================================================================

library(dplyr)
library(ggplot2)
library(corrplot)
library(caret)

# 1. Pearson Correlation Matrix Computation
compute_pearson_correlation <- function(df) {
  num_df <- df %>% select_if(is.numeric)
  corr_matrix <- cor(num_df, use = "pairwise.complete.obs", method = "pearson")
  return(corr_matrix)
}

# 2. Linear Regression Model Training with Caret
train_predictive_regressor <- function(df, target_col, predictor_cols) {
  formula_str <- paste(target_col, "~", paste(predictor_cols, collapse = " + "))
  model_formula <- as.formula(formula_str)
  
  train_control <- trainControl(method = "cv", number = 5)
  model <- train(model_formula, data = df, method = "lm", trControl = train_control)
  
  print(summary(model$finalModel))
  return(model)
}

# 3. K-Means Customer / Record Segmentation
run_kmeans_clustering <- function(df, k = 3) {
  num_scaled <- df %>% select_if(is.numeric) %>% scale()
  set.seed(42)
  km_res <- kmeans(num_scaled, centers = k, nstart = 25)
  df$Cluster <- as.factor(km_res$cluster)
  return(df)
}`;

  const rModule3ForecastingCode = `# ==============================================================================
# MODULE 3: Predictive Decision Support Model (forecast / Holt-Winters)
# Project: InsightHub AI (SIMATS Engineering)
# ==============================================================================

library(forecast)
library(ggplot2)

# 1. Holt-Winters Double Exponential Smoothing with Error Bounds
generate_holt_winters_forecast <- function(time_series_vector, h_periods = 12) {
  ts_data <- ts(time_series_vector, frequency = 12)
  
  # Holt-Winters non-seasonal model
  hw_model <- HoltWinters(ts_data, gamma = FALSE)
  
  # Predict next h_periods with 80% and 95% Confidence Intervals
  forecast_res <- forecast(hw_model, h = h_periods, level = c(80, 95))
  
  return(forecast_res)
}

# 2. Auto.ARIMA Optimal Time-Series Fit
generate_arima_forecast <- function(time_series_vector, h_periods = 12) {
  ts_data <- ts(time_series_vector, frequency = 12)
  arima_fit <- auto.arima(ts_data, seasonal = TRUE, stepwise = FALSE, approximation = FALSE)
  forecast_res <- forecast(arima_fit, h = h_periods, level = c(80, 95))
  return(forecast_res)
}

# 3. What-If Scenario Sensitivity Simulator
simulate_what_if_scenario <- function(base_forecast, price_change_pct = 0.05, cost_change_pct = 0.02, price_elasticity = -0.85) {
  demand_shift <- 1 + (price_elasticity * price_change_pct)
  revenue_multiplier <- (1 + price_change_pct) * demand_shift
  
  adjusted_forecast <- base_forecast$mean * revenue_multiplier
  return(adjusted_forecast)
}`;

  const rMarkdownCode = `---
title: "InsightHub AI - Executive Decision Dossier"
subtitle: "AI-Driven Decision Support System for Business Intelligence"
author: "M Shalini (192311434) & Mukesh G (192321184)"
institution: "SIMATS ENGINEERING, SAVEETHA INSTITUTE OF MEDICAL AND TECHNICAL SCIENCES"
guide: "Kumerasen G"
output: pdf_document
---

\`\`\`{r setup, include=FALSE}
knitr::opts_chunk$set(echo = FALSE, warning = FALSE, message = FALSE)
library(dplyr)
library(ggplot2)
library(corrplot)
library(forecast)
\`\`\`

## 1. Executive Summary & Problem Formulation
This decision dossier is compiled automatically through the R analytical pipeline.

## 2. Data Hygiene Quality Report
\`\`\`{r data-hygiene}
# Ingest and clean
df_raw <- read.csv("dataset.csv")
df_clean <- df_raw %>% distinct()
cat("Total Ingested Records:", nrow(df_raw), "\\n")
cat("Clean Records after Deduplication:", nrow(df_clean), "\\n")
\`\`\`

## 3. Pearson Correlation Manifold
\`\`\`{r corr-plot, fig.width=6, fig.height=4}
num_data <- select_if(df_clean, is.numeric)
corr_matrix <- cor(num_data, use="pairwise.complete.obs")
corrplot(corr_matrix, method="color", addCoef.col="black", tl.col="black")
\`\`\`

## 4. Econometric Forecasting (Holt-Winters)
\`\`\`{r forecast-plot, fig.width=7, fig.height=4}
ts_val <- ts(num_data[[1]], frequency=12)
hw_fit <- HoltWinters(ts_val, gamma=FALSE)
fc <- forecast(hw_fit, h=12)
plot(fc, main="12-Month Predictive Horizon with 80% and 95% Confidence Bounds")
\`\`\`
`;

  return (
    <div className="space-y-10 pb-12">
      
      {/* Page Title Header */}
      <div className="border-b border-slate-200 pb-5">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#187594] bg-sky-50 px-2.5 py-1 rounded-md mb-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Capstone Project Dossier • R Programming for Decision Support Systems</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-display">
          InsightHub AI: System Architecture, Methodology & R Toolchain
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Comprehensive project specification, research architecture, statistical formulations, and executable R packages.
        </p>
      </div>

      {/* 1. Official Capstone Identification Card */}
      <div className="bg-gradient-to-r from-slate-900 via-[#0f4d62] to-[#187594] rounded-3xl p-6 sm:p-8 text-white shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/15 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md text-sky-200 flex items-center justify-center font-bold border border-white/20">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-sky-200 block">
                SIMATS ENGINEERING • SAVEETHA INSTITUTE OF MEDICAL AND TECHNICAL SCIENCES
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold text-white font-display">
                Capstone Project Presentation • R Programming Project
              </h2>
            </div>
          </div>

          <div className="px-3.5 py-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold text-sky-100 self-start sm:self-auto">
            Decision Support System (DSS)
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 text-xs">
          <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/15">
            <span className="text-sky-200 font-semibold block text-[11px]">PROJECT TITLE</span>
            <strong className="text-white text-sm font-display block mt-1">InsightHub AI</strong>
            <p className="text-sky-100 text-[11px] mt-1">An AI-Driven Decision Support System for Automated Data Analysis and Business Intelligence</p>
          </div>

          <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/15">
            <span className="text-sky-200 font-semibold block text-[11px]">PROJECT INVESTIGATORS</span>
            <div className="mt-1 space-y-1">
              <div><strong className="text-white">M Shalini</strong> <span className="text-sky-200 font-mono font-bold">(192311434)</span></div>
              <div><strong className="text-white">Mukesh G</strong> <span className="text-sky-200 font-mono font-bold">(192321184)</span></div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/15">
            <span className="text-sky-200 font-semibold block text-[11px]">PROJECT GUIDE</span>
            <strong className="text-white text-sm font-display block mt-1">Kumerasen G</strong>
            <p className="text-sky-100 text-[11px] mt-1">Department of Computer Science & Engineering, SIMATS Engineering</p>
          </div>
        </div>
      </div>

      {/* 2. Objectives & Problem Statement */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div>
          <div className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded mb-2">
            <span>Project Formulation & Core Objectives</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 font-display">
            Problem Statement & Six Core Objectives
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Businesses generate large volumes of data that are slow and error-prone to clean manually. InsightHub AI automates this workflow directly through R.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { num: '1', title: 'Automate', desc: 'Automate data cleaning, exploratory data analysis (EDA), and statistical testing in R (dplyr, tidyr).' },
            { num: '2', title: 'Visualize', desc: 'Generate interactive dashboards, correlation manifolds, and dynamic ggplot2 charts automatically.' },
            { num: '3', title: 'Explain', desc: 'Translate statistical and econometric outputs into plain-language actionable narrative summaries.' },
            { num: '4', title: 'Predict', desc: 'Provide Holt-Winters and ARIMA time-series forecasting & anomaly trend detection for decision-makers.' },
            { num: '5', title: 'Scale', desc: 'Seamlessly handle multi-dimensional enterprise datasets across Sales, HR, Finance, and Operations.' },
            { num: '6', title: 'Simplify', desc: 'Deliver everything through a frictionless no-code interactive R Shiny web application interface.' },
          ].map((obj) => (
            <div key={obj.num} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#187594] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs">
                {obj.num}
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">{obj.title}</h4>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{obj.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. System Architecture & Layered Pipeline */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div>
          <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded mb-2">
            <Layers className="w-3 h-3 text-emerald-600" />
            <span>5-Tier Layered System Architecture</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 font-display">
            Layered Pipeline: From Raw Data to AI-Generated Business Insight
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Data flows downward deterministically through R engines, with a feedback loop for conversational Q&A.
          </p>
        </div>

        <div className="space-y-3">
          {[
            {
              layer: 'Data Layer',
              desc: 'CSV / Excel / SQL / API Ingestion engine with schema parsing and variable typing.',
              rPkg: 'readr, readxl, DBI, jsonlite',
              color: 'border-l-sky-500',
            },
            {
              layer: 'Processing Layer',
              desc: 'Data hygiene, missing value imputation (mean/median/mode), 1.5×IQR outlier capping, deduplication.',
              rPkg: 'dplyr, tidyr',
              color: 'border-l-emerald-500',
            },
            {
              layer: 'Analytics Layer',
              desc: 'Pearson correlation matrix, regression modeling, k-means clustering, Holt-Winters / ARIMA forecasting.',
              rPkg: 'caret, forecast, stats, corrplot',
              color: 'border-l-[#187594]',
            },
            {
              layer: 'AI Insight Layer',
              desc: 'NLP-based summarization of statistical results into plain-language business recommendations.',
              rPkg: 'httr2 / ellmer (Gemini API Integration)',
              color: 'border-l-indigo-500',
            },
            {
              layer: 'Presentation Layer',
              desc: 'Interactive Shiny dashboards, real-time What-If sensitivity sliders, exportable PDF/HTML reports.',
              rPkg: 'shiny, bslib, plotly, DT, rmarkdown',
              color: 'border-l-amber-500',
            },
          ].map((item, idx) => (
            <div key={idx} className={`p-4 rounded-2xl bg-slate-50 border border-slate-200 border-l-4 ${item.color} flex flex-col sm:flex-row sm:items-center justify-between gap-2`}>
              <div>
                <span className="text-xs font-bold text-slate-900">{item.layer}</span>
                <p className="text-xs text-slate-600 mt-0.5">{item.desc}</p>
              </div>
              <div className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#187594] whitespace-nowrap self-start sm:self-auto">
                R: {item.rPkg}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. The 3 Core Presentation Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Module 1 */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 text-[#187594]">MODULE 01</span>
              <Database className="w-4 h-4 text-[#187594]" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 font-display mt-2">
              Data Acquisition & Intelligent Processing
            </h4>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Transforms heterogeneous raw spreadsheets into structured, clean data using intelligent preprocessing in R (<code className="text-[#187594] font-bold">dplyr</code> & <code className="text-[#187594] font-bold">tidyr</code>).
            </p>
          </div>
          <div className="pt-3 border-t border-slate-100 space-y-1 text-[11px] text-slate-700">
            <div>✓ Missing imputation (Median/Mean/Mode)</div>
            <div>✓ Tukey 1.5×IQR outlier capping</div>
            <div>✓ Deduplication & column validation</div>
          </div>
        </div>

        {/* Module 2 */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">MODULE 02</span>
              <BarChart3 className="w-4 h-4 text-emerald-600" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 font-display mt-2">
              Business Intelligence & Predictive Analytics
            </h4>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Identifies trends, correlation manifolds, and business drivers using R statistical packages (<code className="text-emerald-700 font-bold">stats</code>, <code className="text-emerald-700 font-bold">corrplot</code>, <code className="text-emerald-700 font-bold">caret</code>).
            </p>
          </div>
          <div className="pt-3 border-t border-slate-100 space-y-1 text-[11px] text-slate-700">
            <div>✓ Pearson correlation coefficients</div>
            <div>✓ Bivariate scatter regression lines</div>
            <div>✓ K-means cluster segmentation</div>
          </div>
        </div>

        {/* Module 3 */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">MODULE 03</span>
              <TrendingUp className="w-4 h-4 text-amber-600" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 font-display mt-2">
              Predictive Decision Support Model
            </h4>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Converts analytical patterns into actionable business forecasts and What-If scenario simulations via R (<code className="text-amber-800 font-bold">forecast</code>).
            </p>
          </div>
          <div className="pt-3 border-t border-slate-100 space-y-1 text-[11px] text-slate-700">
            <div>✓ Holt-Winters double smoothing</div>
            <div>✓ 80% and 95% confidence intervals</div>
            <div>✓ What-If sensitivity elasticity simulator</div>
          </div>
        </div>

      </div>

      {/* 5. Complete R Code Studio & Executable Scripts */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#187594] bg-sky-50 px-2.5 py-1 rounded-md mb-1">
              <Terminal className="w-3.5 h-3.5" />
              <span>Executable R Code Studio</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display">
              Ready-to-Run R Scripts for RStudio & Shiny
            </h3>
            <p className="text-xs text-slate-500">
              Download or copy standalone R scripts corresponding to each module in the capstone project.
            </p>
          </div>

          {/* Quick Copy Install Button */}
          <button
            onClick={() => handleCopy(rInstallCommand, 'install')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 font-mono text-xs font-bold transition-all shadow-xs self-start sm:self-auto"
          >
            {copiedScript === 'install' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copiedScript === 'install' ? 'Copied Install Script!' : 'Copy R Package Installs'}</span>
          </button>
        </div>

        {/* Script Selection Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'app', label: '1. app.R (Shiny App)', desc: 'Complete UI + Server' },
            { id: 'cleaning', label: '2. Module 1 (dplyr)', desc: 'Data Hygiene' },
            { id: 'eda', label: '3. Module 2 (stats/caret)', desc: 'EDA & Regressions' },
            { id: 'forecasting', label: '4. Module 3 (forecast)', desc: 'Holt-Winters' },
            { id: 'rmarkdown', label: '5. Executive Report', desc: 'R Markdown (.Rmd)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveCodeTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeCodeTab === tab.id
                  ? 'bg-[#187594] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Code Viewer Box */}
        <div className="relative rounded-2xl bg-slate-950 text-slate-200 font-mono text-xs p-4 sm:p-6 overflow-x-auto border border-slate-800 shadow-inner">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-800">
            <span className="text-[11px] text-slate-400 font-bold">
              {activeCodeTab === 'app' && 'app.R • Complete R Shiny Decision Support System'}
              {activeCodeTab === 'cleaning' && 'module1_cleaning.R • Data Acquisition & Preprocessing (dplyr/tidyr)'}
              {activeCodeTab === 'eda' && 'module2_eda.R • Statistical EDA & Correlation (stats/corrplot/caret)'}
              {activeCodeTab === 'forecasting' && 'module3_forecasting.R • Predictive Time-Series (forecast/Holt-Winters)'}
              {activeCodeTab === 'rmarkdown' && 'executive_report.Rmd • R Markdown Executive Dossier Generator'}
            </span>

            <button
              onClick={() => {
                const codeMap = {
                  app: rShinyAppCode,
                  cleaning: rModule1CleaningCode,
                  eda: rModule2EdaCode,
                  forecasting: rModule3ForecastingCode,
                  rmarkdown: rMarkdownCode,
                };
                handleCopy(codeMap[activeCodeTab], activeCodeTab);
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors border border-slate-700"
            >
              {copiedScript === activeCodeTab ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy Script</span>
                </>
              )}
            </button>
          </div>

          <pre className="text-slate-300 leading-relaxed overflow-x-auto">
            {activeCodeTab === 'app' && rShinyAppCode}
            {activeCodeTab === 'cleaning' && rModule1CleaningCode}
            {activeCodeTab === 'eda' && rModule2EdaCode}
            {activeCodeTab === 'forecasting' && rModule3ForecastingCode}
            {activeCodeTab === 'rmarkdown' && rMarkdownCode}
          </pre>
        </div>
      </div>

      {/* 6. Conclusion & Future Scope */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
        <div className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
          <span>Conclusion & Future Research Horizon</span>
        </div>
        <h3 className="text-lg font-bold text-slate-900 font-display">
          System Conclusion & Strategic Scope
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700 leading-relaxed pt-1">
          <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-2">
            <strong className="text-indigo-900 text-sm font-display block">Conclusion</strong>
            <p>
              InsightHub AI demonstrates that <strong>R programming</strong> can power a complete, automated decision-support pipeline—from raw data ingestion to AI-narrated business insights—making data-driven decision making accessible to non-technical executives and researchers.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-sky-50/50 border border-sky-100 space-y-2">
            <strong className="text-sky-900 text-sm font-display block">Future Scope</strong>
            <ul className="space-y-1.5 list-disc list-inside text-slate-600">
              <li>Integrate Large Language Models for conversational natural language Q&A.</li>
              <li>Add real-time streaming data support (Kafka / Live REST APIs).</li>
              <li>Support voice-based query interfaces for executive dashboards.</li>
              <li>Deploy as a multi-tenant cloud-hosted SaaS product with role-based access control.</li>
            </ul>
          </div>
        </div>
      </div>

    </div>
  );
};
