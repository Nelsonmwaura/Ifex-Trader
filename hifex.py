
# MY PYTHON SCRAPPER CODE

import requests
from bs4 import BeautifulSoup
import os
from urllib.parse import urljoin, urlparse

# =========================
# SETTINGS
# =========================
BASE_DOMAIN = "https://hifextrader.com"
PAGES = [
    "/index.html",
    "/tools.html",
    "/10copytrade.html",
    "/linkoptions.html",
    "/download.html",
    "/login.html",
]
SAVE_DIR = "scraped_site"

# =========================
# HELPER FUNCTIONS
# =========================
def download_file(url, folder):
    """Download a file and save it inside the given folder"""
    try:
        response = requests.get(url, timeout=10)
        if response.status_code == 200:
            os.makedirs(folder, exist_ok=True)
            filename = os.path.join(folder, os.path.basename(urlparse(url).path))
            with open(filename, "wb") as f:
                f.write(response.content)
            print(f"Saved: {filename}")
            return filename
    except Exception as e:
        print(f"Failed to download {url}: {e}")
    return None


def scrape_page(page_path):
    """Scrape one page and fix its assets"""
    url = urljoin(BASE_DOMAIN, page_path)
    print(f"\n Fetching {url}...")
    response = requests.get(url)
    if response.status_code != 200:
        print(" Failed:", response.status_code)
        return

    soup = BeautifulSoup(response.text, "lxml")

    # Collect assets
    assets = []
    for css in soup.find_all("link", {"rel": "stylesheet"}):
        if css.get("href"):
            assets.append(("css", css["href"]))
    for js in soup.find_all("script"):
        if js.get("src"):
            assets.append(("js", js["src"]))
    for img in soup.find_all("img"):
        if img.get("src"):
            assets.append(("images", img["src"]))

    # Download assets and fix links
    for folder, link in assets:
        asset_url = urljoin(url, link)
        local_file = download_file(asset_url, os.path.join(SAVE_DIR, folder))
        if local_file:
            if folder == "css":
                for tag in soup.find_all("link", href=link):
                    tag["href"] = os.path.relpath(local_file, SAVE_DIR)
            elif folder == "js":
                for tag in soup.find_all("script", src=link):
                    tag["src"] = os.path.relpath(local_file, SAVE_DIR)
            elif folder == "images":
                for tag in soup.find_all("img", src=link):
                    tag["src"] = os.path.relpath(local_file, SAVE_DIR)

    # Save page locally
    save_path = os.path.join(SAVE_DIR, os.path.basename(page_path))
    if not save_path.endswith(".html"):
        save_path += ".html"

    os.makedirs(SAVE_DIR, exist_ok=True)
    with open(save_path, "w", encoding="utf-8") as f:
        f.write(soup.prettify())

    print(f"Saved page: {save_path}")


# =========================
# MAIN LOOP
# =========================
if __name__ == "__main__":
    for page in PAGES:
        scrape_page(page)

    print("\n All pages scraped successfully! Check the 'scraped_site' folder.")
