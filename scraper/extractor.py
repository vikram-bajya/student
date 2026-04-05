import pdfplumber
import re
import logging
from psycopg2.extras import execute_values

def extract_text_from_pdf(pdf_path):
    """Extract text from all pages of a PDF file."""
    text = ""
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        return text
    except Exception as e:
        logging.error(f"Error extracting text from {pdf_path}: {e}")
        return ""

def parse_questions(text):
    """Parse text into a list of question dictionaries."""
    questions = []
    
    # Regex to find question blocks: starts with a number followed by . or )
    # This is a simplified regex; production scrapers often need more complex logic
    # depending on the paper layout.
    q_pattern = re.compile(r"(?m)^\s*(\d+)[.)]\s+(.+?)(?=\n\s*\d+[.)]|$)", re.DOTALL)
    
    # Regex to find options within a question block
    opt_pattern = re.compile(r"\s*([A-D])[.)]\s+(.+?)(?=\s*[A-D][.)]|$)", re.DOTALL)

    matches = q_pattern.findall(text)
    for q_no, q_content in matches:
        # Find options inside the question content
        opts = opt_pattern.findall(q_content)
        opts_dict = {f"option{o[0]}": o[1].strip() for o in opts}
        
        # Clean question text by removing options from it
        q_text = opt_pattern.sub("", q_content).strip()
        
        questions.append({
            "questionNo": int(q_no),
            "text": q_text,
            "optionA": opts_dict.get("optionA"),
            "optionB": opts_dict.get("optionB"),
            "optionC": opts_dict.get("optionC"),
            "optionD": opts_dict.get("optionD")
        })
    
    return questions

def save_questions_to_db(conn, paper_id, questions):
    """Batch insert questions into the database."""
    if not questions:
        return

    query = """
    INSERT INTO "Question" (id, "paperId", "questionNo", text, "optionA", "optionB", "optionC", "optionD", "createdAt")
    VALUES %s
    ON CONFLICT ("paperId", "questionNo") DO NOTHING
    """
    
    # Prepare data for batch insertion (using md5 for IDs as a simple approach)
    values = [
        (
            f"{paper_id}_{q['questionNo']}", # Simple composite ID
            paper_id,
            q["questionNo"],
            q["text"],
            q.get("optionA"),
            q.get("optionB"),
            q.get("optionC"),
            q.get("optionD"),
            "NOW()" # This will be handled by the DB if not literal, but execute_values needs values
        )
        for q in questions
    ]

    try:
        with conn.cursor() as cur:
            # psycopg2's execute_values is efficient for batch insertion
            # We'll use batches of 50 as requested
            for i in range(0, len(values), 50):
                batch = values[i:i+50]
                execute_values(cur, """
                    INSERT INTO "Question" (id, "paperId", "questionNo", text, "optionA", "optionB", "optionC", "optionD", "createdAt")
                    VALUES %s
                    ON CONFLICT ("paperId", "questionNo") DO NOTHING
                """, batch)
            conn.commit()
            logging.info(f"Saved {len(questions)} questions for paper {paper_id}")
    except Exception as e:
        conn.rollback()
        logging.error(f"Error saving questions to DB: {e}")
        raise
