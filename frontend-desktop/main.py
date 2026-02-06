import sys
from PyQt6.QtWidgets import QApplication
from PyQt6.QtCore import QSize
from ui.login_window import LoginWindow
from api_client import APIClient


class ChemicalEquipmentApp:
    def __init__(self):
        self.app = QApplication(sys.argv)
        self.app.setStyle("Fusion")
        self.api_client = APIClient()
        self.login_window = None
        self.dashboard_window = None

    def show_login(self):
        try:
            from ui.dashboard_window import DashboardWindow

            self.login_window = LoginWindow(self.api_client)
            self.login_window.login_successful.connect(self.show_dashboard)
            self.login_window.show()
        except Exception as e:
            print(f"ERROR in show_login: {e}")
            import traceback
            traceback.print_exc()
            raise e

    def show_dashboard(self):
        from ui.dashboard_window import DashboardWindow

        if self.login_window:
            self.login_window.close()

        self.dashboard_window = DashboardWindow(self.api_client)
        self.dashboard_window.show()

    def run(self):
        self.show_login()
        return self.app.exec()


if __name__ == "__main__":
    try:
        print("Starting application...")
        app = ChemicalEquipmentApp()
        print("App initialized. Running...")
        ret = app.run()
        print(f"App finished with return code: {ret}")
        sys.exit(ret)
    except Exception as e:
        print(f"CRITICAL ERROR: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
