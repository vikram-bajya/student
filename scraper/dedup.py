import logging
from scraper.db import get_connection

def find_duplicates(conn):
    """Simple check for papers with the same exam, year, and subject."""
    try:
        with conn.cursor() as cur:
            # Finding duplicate papers based on unique constraint fields
            cur.execute("""
                SELECT "examId", year, subject, COUNT(*)
                FROM "Paper"
                GROUP BY "examId", year, subject
                HAVING COUNT(*) > 1;
            """)
            dupes = cur.fetchall()
            
            for exam_id, year, subject, count in dupes:
                logging.info(f"Duplicate found: Exam {exam_id}, Year {year}, Subject {subject} (Count: {count})")
                # More complex logic could compare question counts here
                
    except Exception as e:
        logging.error(f"Error finding duplicates: {e}")
        raise

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    conn = get_connection()
    try:
        find_duplicates(conn)
    finally:
        conn.close()
