import os
import argparse
import logging
from dotenv import load_dotenv
from scraper.db import get_connection
from scraper.sources.upsc import scrape_upsc
from scraper.sources.ssc import scrape_ssc
from scraper.sources.nta import scrape_nta
from scraper.dedup import find_duplicates

# Load environment variables
load_dotenv()

def main():
    parser = argparse.ArgumentParser(description="PYQ Platform Scraper Entry Point")
    parser.add_argument("--source", type=str, choices=["upsc", "ssc", "nta", "all"], default="all",
                        help="Which source to scrape (default: all)")
    parser.add_argument("--year", type=int, help="Optional: specific year to scrape")
    parser.add_argument("--download-dir", type=str, default="./downloads",
                        help="Directory to save PDF files (default: ./downloads)")

    args = parser.parse_args()

    # Configure logging
    log_level = os.getenv("LOG_LEVEL", "INFO")
    logging.basicConfig(
        level=getattr(logging, log_level),
        format="%(asctime)s [%(levelname)s] %(message)s"
    )

    # Ensure download directory exists
    if not os.path.exists(args.download_dir):
        os.makedirs(args.download_dir)
        logging.info(f"Created download directory: {args.download_dir}")

    conn = get_connection()
    try:
        if args.source in ["upsc", "all"]:
            logging.info("Starting UPSC Scraper...")
            scrape_upsc(conn, args.download_dir)
            
        if args.source in ["ssc", "all"]:
            logging.info("Starting SSC Scraper...")
            scrape_ssc(conn, args.download_dir)
            
        if args.source in ["nta", "all"]:
            logging.info("Starting NTA Scraper...")
            scrape_nta(conn, args.download_dir)

        logging.info("Running duplication detection...")
        find_duplicates(conn)
        
        logging.info("Scraping cycle successfully completed.")

    except Exception as e:
        logging.error(f"Execution Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    main()
