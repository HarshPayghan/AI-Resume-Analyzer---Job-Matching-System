import sys
import json
import os
from resume_parser import extract_text_from_pdf, extract_metadata
from skill_extractor import extract_skills
from matcher import calculate_match, calculate_tfidf_similarity

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Missing parameters. Mode and data path required."}))
        sys.exit(1)
        
    mode = sys.argv[1]
    
    if mode == "parse":
        pdf_path = sys.argv[2]
        text, err = extract_text_from_pdf(pdf_path)
        if err:
            print(json.dumps({"error": err}))
            sys.exit(1)
            
        name, email = extract_metadata(text)
        skills = extract_skills(text)
        
        output = {
            "candidate_name": name,
            "email": email,
            "skills": skills,
            "resume_text": text
        }
        print(json.dumps(output))
        
    elif mode == "match":
        # Receives continuous payload structures
        try:
            data = json.loads(sys.argv[2])
            resume_skills = data.get("resume_skills", [])
            job_skills = data.get("job_skills", [])
            resume_text = data.get("resume_text", "")
            job_description = data.get("job_description", "")
            
            match_pct, matching, missing = calculate_match(resume_skills, job_skills)
            tfidf_pct = calculate_tfidf_similarity(resume_text, job_description)
            
            output = {
                "match_percentage": match_pct,
                "text_similarity_percentage": tfidf_pct,
                "matching_skills": matching,
                "missing_skills": missing
            }
            print(json.dumps(output))
        except Exception as e:
            print(json.dumps({"error": f"Failed during matching process: {str(e)}"}))
            sys.exit(1)

if __name__ == "__main__":
    main()