import requests
import time
import logging
from bs4 import BeautifulSoup
from scraper.db import upsert_paper
from scraper.extractor import extract_text_from_pdf, parse_questions, save_questions_to_db

NTA_URL = "https://nta.ac.in/Download/ExamPaper/"

def scrape_nta(conn, download_dir):
    """Scrape NTA previous question papers (NEET/JEE)."""
    logging.info("Starting NTA scraper...")
    session = requests.Session()
    session.headers.update({"User-Agent": "Mozilla/5.0 (research bot)"})

    try:
        response = session.get(NTA_URL)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, 'lxml')

        # Find PDF links on NTA Download page
        links = soup.find_all('a', href=True)
        pdf_links = [l for l in links if l['href'].endswith('.pdf')]

        for link in pdf_links:
            pdf_url = link['href']
            if not pdf_url.startswith('http'):
                pdf_url = f"https://nta.ac.in{pdf_url}"
                
            title = link.text.strip() or "NTA Paper"
            
            # Identify if it's NEET or JEE from the filename/link
            exam_slug = "neet" if "neet" in title.lower() or "neet" in pdf_url.lower() else "jee-mains"
            year = 2024 # Default for testing
            subject = "Paper 1"

            logging.info(f"Downloading: {pdf_url}")
            
            # 1. Download PDF
            pdf_res = session.get(pdf_url)
            pdf_filename = pdf_url.split('/')[-1]
            pdf_path = f"{download_dir}/{pdf_filename}"
            
            with open(pdf_path, "wb") as f:
                f.write(pdf_res.content)
            
            # 2. Upsert Paper to DB
            paper_id = upsert_paper(conn, exam_slug, year, subject, title, pdf_url, pdf_path)
            
            # 3. Extract and Save Questions
            text = extract_text_from_pdf(pdf_path)
            questions = parse_questions(text)
            save_questions_to_db(conn, paper_id, questions)
            
            # 4. Respectful delay
            time.sleep(2)

    except Exception as e:
        logging.error(f"NTA Scraping failed: {e}")
        raise
