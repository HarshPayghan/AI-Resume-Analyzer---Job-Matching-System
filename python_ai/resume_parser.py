import pdfplumber
import re
import os

def extract_text_from_pdf(pdf_path):
    if not os.path.exists(pdf_path):
        return None, "File not found."
    
    text = ""
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        return text.strip(), None
    except Exception as e:
        return None, str(e)

def extract_metadata(text):
    # Fallback default name from first line if no clear match
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    name = lines[0] if lines else "Unknown Candidate"
    
    # Check for systemic structures or capitalization
    for line in lines[:5]:
        if re.search(r'^[A-Z][a-z]+\s[A-Z][a-z]+', line):
            name = line
            break

    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    email = email_match.group(0) if email_match else "N/A"
    
    return name, email