
import sys
try:
    from PyQt5.QtWidgets import QApplication, QLabel
    print("PyQt5 imported successfully")
except ImportError as e:
    print(f"ImportError: {e}")
    sys.exit(1)
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)

app = QApplication(sys.argv)
label = QLabel("Hello World")
label.show()
print("App created successfully")
# sys.exit(app.exec_()) # Don't block
