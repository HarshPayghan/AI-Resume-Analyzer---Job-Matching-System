import re

PREDEFINED_SKILLS = [
    "Python", "Java", "C++", "C", "JavaScript", "HTML", "CSS", 
    "ReactJS", "NodeJS", "ExpressJS", "SQL", "MySQL", "MongoDB", 
    "Git", "GitHub", "Selenium", "Playwright", "Manual Testing", 
    "Automation Testing", "Bootstrap", "REST API"
]

def extract_skills(text):
    found_skills = set()
    # Normalize texts for case-insensitive matching
    normalized_text = text.lower()
    
    for skill in PREDEFINED_SKILLS:
        # Create regex bounding to catch words cleanly while handling special characters
        escaped_skill = re.escape(skill.lower())
        # Custom boundaries for skills like C++ or JavaScript
        if '++' in skill:
            pattern = r'\bc\+\+'
        elif skill.lower() in ['c', 'git', 'sql']:
            pattern = r'\b' + escaped_skill + r'\b'
        else:
            pattern = r'\b' + escaped_skill + r'\b|' + escaped_skill
            
        if re.search(pattern, normalized_text):
            found_skills.add(skill)
            
    return list(found_skills)