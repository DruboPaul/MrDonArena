import time
import random
import tkinter as tk
from tkinter import messagebox, font
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager

class MrDonArenaGUI:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("Mr. Don's Arena - Premium Automation")
        self.root.geometry("450x600")
        self.root.configure(bg="#0f172a") # Dark blue/slate background
        self.root.attributes('-topmost', True)
        self.root.resizable(False, False)
        
        # Custom Fonts
        self.title_font = font.Font(family="Inter", size=20, weight="bold")
        self.label_font = font.Font(family="Inter", size=10)
        self.btn_font = font.Font(family="Inter", size=11, weight="bold")
        
        self.result = {}
        self.setup_ui()

    def setup_ui(self):
        # Header / Branding
        header_frame = tk.Frame(self.root, bg="#1e293b", height=80)
        header_frame.pack(fill="x", pady=(0, 20))
        
        title_label = tk.Label(header_frame, text="MR. DON'S ARENA", font=self.title_font, fg="#38bdf8", bg="#1e293b")
        title_label.pack(pady=20)

        # Content Frame
        content = tk.Frame(self.root, bg="#0f172a", padx=30)
        content.pack(fill="both", expand=True)

        def create_entry(parent, label, is_pass=False):
            tk.Label(parent, text=label, font=self.label_font, fg="#94a3b8", bg="#0f172a").pack(anchor="w", pady=(10, 5))
            entry = tk.Entry(parent, font=("Inter", 12), fg="#38bdf8", bg="#1e293b", insertbackground="white", 
                             relief="flat", borderwidth=10, show="*" if is_pass else "")
            entry.pack(fill="x")
            return entry

        self.url_entry = create_entry(content, "TARGET WEBSITE URL")
        self.url_entry.insert(0, "https://drubo-paul-career-platform.vercel.app/login")

        self.user_entry = create_entry(content, "EMAIL / PHONE / USERNAME")
        self.pass_entry = create_entry(content, "PASSWORD", is_pass=True)

        # Hammer Mode Toggle
        self.hammer_var = tk.BooleanVar(value=True)
        hammer_check = tk.Checkbutton(content, text="Enable Hammer Mode (Auto-Retry)", variable=self.hammer_var,
                                      font=self.label_font, fg="#38bdf8", bg="#0f172a", selectcolor="#1e293b",
                                      activebackground="#0f172a", activeforeground="#38bdf8")
        hammer_check.pack(anchor="w", pady=15)

        self.attempts_entry = create_entry(content, "MAX RETRY ATTEMPTS")
        self.attempts_entry.insert(0, "100")

        # Start Button
        start_btn = tk.Button(self.root, text="LAUNCH AUTOMATION", font=self.btn_font, fg="#0f172a", bg="#38bdf8", highlightbackground="#0f172a",
                              activebackground="#0284c7", activeforeground="white", relief="flat", 
                              width=30, height=2, command=self.on_start)
        start_btn.pack(pady=30)

        # Footer
        tk.Label(self.root, text="Powered by Advanced Stealth Technology", font=("Inter", 8), fg="#475569", bg="#0f172a").pack(side="bottom", pady=10)

    def on_start(self):
        self.result = {
            "url": self.url_entry.get(),
            "user": self.user_entry.get(),
            "pass": self.pass_entry.get(),
            "hammer": self.hammer_var.get(),
            "max": int(self.attempts_entry.get() if self.attempts_entry.get().isdigit() else 100)
        }
        if not self.result["url"] or not self.result["user"] or not self.result["pass"]:
            messagebox.showwarning("Incomplete Info", "Please fill all required fields, Mr. Don!")
            return
        self.root.destroy()

    def get_data(self):
        self.root.mainloop()
        return self.result

class InteractiveStealthAutomator:
    def __init__(self, headless=False):
        self.options = Options()
        if headless:
            self.options.add_argument("--headless=new")
        
        self.options.add_argument("--disable-blink-features=AutomationControlled")
        self.options.add_experimental_option("excludeSwitches", ["enable-automation"])
        self.options.add_experimental_option("useAutomationExtension", False)
        
        user_agent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        self.options.add_argument(f"user-agent={user_agent}")

        self.driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=self.options)
        self.driver.execute_cdp_cmd("Page.addScriptToEvaluateOnNewDocument", {
            "source": "Object.defineProperty(navigator, 'webdriver', {get: () => undefined})"
        })

    def human_type(self, element, text):
        for char in text:
            element.send_keys(char)
            time.sleep(random.uniform(0.05, 0.15))

    def run(self):
        # Initialize the Premium GUI
        ui = MrDonArenaGUI()
        data = ui.get_data()
        
        if not data:
            print("[LOG] Process cancelled.")
            return

        target_url = data["url"]
        username = data["user"]
        password = data["pass"]
        hammer_mode = data["hammer"]
        max_attempts = data["max"]

        print(f"[LOG] Mr. Don's Arena is navigating to {target_url}...")
        self.driver.get(target_url)
        
        attempts = 0
        user_selectors = ["input[type='email']", "input[type='tel']", "input[type='text']", "input[name*='user']", "input[id*='user']"]

        while attempts < max_attempts:
            attempts += 1
            print(f"[LOG] Attempt {attempts} of {max_attempts}...")
            
            try:
                wait = WebDriverWait(self.driver, 10)
                user_field = None
                for sel in user_selectors:
                    try:
                        f = self.driver.find_element(By.CSS_SELECTOR, sel)
                        if f.is_displayed():
                            user_field = f
                            break
                    except: continue

                pass_field = self.driver.find_element(By.CSS_SELECTOR, "input[type='password']")
                
                if user_field and pass_field:
                    user_field.clear()
                    self.human_type(user_field, username)
                    pass_field.clear()
                    self.human_type(pass_field, password)
                    
                    time.sleep(random.uniform(0.5, 1.0))
                    
                    buttons = self.driver.find_elements(By.TAG_NAME, "button")
                    clicked = False
                    for btn in buttons:
                        btn_text = btn.text.lower()
                        if any(x in btn_text for x in ["sign", "log", "enter", "next", "submit"]):
                            btn.click()
                            clicked = True
                            print(f"[LOG] Executed Login Action: {btn.text}")
                            break
                    
                    if not clicked:
                        try:
                            self.driver.find_element(By.CSS_SELECTOR, "input[type='submit']").click()
                            clicked = True
                        except: pass

                    time.sleep(5)
                    curr_url = self.driver.current_url.lower()
                    if "login" not in curr_url and "signin" not in curr_url and target_url.lower() not in curr_url:
                        print(f"[SUCCESS] Mission Accomplished. Redirected to {self.driver.current_url}")
                        break
                    
                    if not hammer_mode: break
                    print("[LOG] Server load or failed login. Retrying...")
                    self.driver.refresh()
                    time.sleep(2)
                else:
                    print("[ERROR] Fields not detected on this pass.")
                    if not hammer_mode: break
                    self.driver.refresh()
                    time.sleep(2)

            except Exception as e:
                print(f"[ERROR] Logic Error on Attempt {attempts}: {e}")
                if not hammer_mode: break
                self.driver.refresh()
                time.sleep(2)

        print("[INFO] Arena session complete. Manual control active.")
        while True:
            time.sleep(1)

if __name__ == "__main__":
    automator = InteractiveStealthAutomator()
    automator.run()
