
import sys
try:
    from PyQt6.QtWidgets import QApplication, QLabel
    print("PyQt6 imported successfully")
except ImportError as e:
    print(f"ImportError: {e}")
    sys.exit(1)
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)

app = QApplication(sys.argv)
label = QLabel("Hello World via PyQt6")
label.show()
print("PyQt6 App created successfully")
