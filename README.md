# ExamPoint Ecosystem

ExamPoint is a suite of tools designed for automated exam extraction from PDFs and a dedicated web application for displaying and interacting with those exam questions.

## Problem Statement
Educators and students often struggle with converting static exam PDFs into machine-readable, interactive formats. Manual conversion is error-prone, labor-intensive, and fails to preserve the metadata required for reliable study aids, such as answer explanations and traceability to the source material.

## Objective
To provide an end-to-end pipeline that:
1. **Extracts** exam questions from unstructured PDF files accurately.
2. **Validates** the extracted data against a canonical JSON schema to ensure integrity.
3. **Displays** the generated exams in a user-friendly, interactive React application.

## Accomplishment
This ecosystem is accomplished through a two-part solution:

### 1. [PDF-to-Exam JSON Agent](pdf-to-exam-json-agent/README.md)
*Purpose: Data Ingestion and Normalization.*
An automated CLI agent that parses raw PDF documents into a strictly validated JSON format (v1.0.0). It ensures that all data adheres to a hardcoded schema and performs duplicate detection and extraction validation.

[View PDF-to-Exam JSON Agent Documentation](pdf-to-exam-json-agent/README.md)

### 2. [React Exam App](react-exam-app/README.md)
*Purpose: User Interface and Interaction.*
A web-based interface that consumes the validated JSON output from the Agent to provide an interactive examination experience, allowing users to navigate questions, check answers, and review detailed explanations.

[View React Exam App Documentation](react-exam-app/README.md)

---

## Ecosystem Setup
Each sub-project contains its own installation and usage instructions within its respective `README.md` file. Please refer to them for project-specific commands and configurations.
