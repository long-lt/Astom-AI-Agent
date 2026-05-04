import os
import re

# Root projects directory (at the top level of the workspace)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
PROJECTS_ROOT = os.path.join(BASE_DIR, "projects")

def _slugify(text):
    """Simple slugify for path safety."""
    text = text.lower()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[\s_-]+', '_', text)
    return text.strip('_')

def get_project_dir(project_id: int, project_name: str):
    """Gets or creates the physical directory for a project."""
    slug = _slugify(project_name)
    dir_name = f"{project_id}_{slug}"
    project_path = os.path.join(PROJECTS_ROOT, dir_name)
    
    if not os.path.exists(project_path):
        os.makedirs(project_path, exist_ok=True)
        
    return project_path

def write_project_file(project_id: int, project_name: str, file_path: str, content: str):
    """Writes a file to the project's physical workspace."""
    project_dir = get_project_dir(project_id, project_name)
    
    # Ensure nested directories exist (e.g., lib/models/...)
    full_path = os.path.join(project_dir, file_path)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)
    
    return full_path

def generate_ai_manifest(project_id: int, project_name: str, data: dict):
    """Generates the AI-readable manifest file for project context."""
    manifest_content = f"""# AI PROJECT MANIFEST: {project_name}
    
## Identity
- **Project ID**: {project_id}
- **Project Name**: {project_name}
- **Generated At**: {data.get('timestamp', 'N/A')}

## Project Goal
{data.get('description', 'No description provided.')}

## Architecture & Design (Zhuge Liang)
{data.get('planning_summary', 'N/A')}

## Implementation Details (Xun Yu & Guan Yu)
{data.get('task_summary', 'N/A')}

## How to use this manifest
This file is designed for future AI Agents to quickly regain context of this project. 
When resuming work, read this file first to understand the architectural intent and current progress.
"""
    return write_project_file(project_id, project_name, "ai_manifest.md", manifest_content)
