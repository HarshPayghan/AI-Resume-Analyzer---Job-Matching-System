from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def calculate_match(resume_skills, job_skills):
    if not job_skills:
        return 0.0, [], []
        
    res_set = set([s.lower() for s in resume_skills])
    job_set = set([s.lower() for s in job_skills])
    
    matching_set = res_set.intersection(job_set)
    missing_set = job_set - res_set
    
    # Reconstruct casing based on original job list strings
    match_percentage = (len(matching_set) / len(job_set)) * 100
    
    matching_skills = [s for s in job_skills if s.lower() in matching_set]
    missing_skills = [s for s in job_skills if s.lower() in missing_set]
    
    return round(match_percentage, 2), matching_skills, missing_skills

def calculate_tfidf_similarity(resume_text, job_description):
    if not resume_text or not job_description:
        return 0.0
    try:
        vectorizer = TfidfVectorizer(stop_words='english')
        tfidf = vectorizer.fit_transform([resume_text, job_description])
        sim = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
        return round(float(sim) * 100, 2)
    except Exception:
        return 0.0