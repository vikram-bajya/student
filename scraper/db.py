import os
import psycopg2
import logging
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

def get_connection():
    """Establish and return a database connection."""
    try:
        conn = psycopg2.connect(DATABASE_URL)
        return conn
    except Exception as e:
        logging.error(f"Failed to connect to DB: {e}")
        raise

def get_exam_id(conn, slug):
    """Retrieve ExamCategory ID from DB based on slug."""
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT id FROM "ExamCategory" WHERE slug = %s', (slug,))
            row = cur.fetchone()
            if row:
                return row[0]
            return None
    except Exception as e:
        logging.error(f"Error getting exam ID for {slug}: {e}")
        raise

def upsert_paper(conn, exam_slug, year, subject, title, source_url, file_path=None):
    """Insert or update a Paper record."""
    try:
        exam_id = get_exam_id(conn, exam_slug)
        if not exam_id:
            logging.error(f"ExamCategory not found for slug: {exam_slug}")
            return None

        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO "Paper" (id, title, "examId", year, subject, "sourceUrl", "fileUrl", "scrapedAt")
                VALUES (md5(random()::text || clock_timestamp()::text)::uuid::text, %s, %s, %s, %s, %s, %s, NOW())
                ON CONFLICT ("examId", year, subject)
                DO UPDATE SET "scrapedAt" = NOW(), title = EXCLUDED.title, "sourceUrl" = EXCLUDED."sourceUrl"
                RETURNING id;
            """, (title, exam_id, year, subject, source_url, file_path))
            paper_id = cur.fetchone()[0]
            conn.commit()
            return paper_id
    except Exception as e:
        conn.rollback()
        logging.error(f"Error upserting paper: {e}")
        raise

def mark_paper_verified(conn, paper_id):
    """Mark a paper as verified in the database."""
    try:
        with conn.cursor() as cur:
            cur.execute('UPDATE "Paper" SET "isVerified" = TRUE WHERE id = %s', (paper_id,))
            conn.commit()
    except Exception as e:
        conn.rollback()
        logging.error(f"Error marking paper verified: {e}")
        raise
