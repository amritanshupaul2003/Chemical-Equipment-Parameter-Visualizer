from PyQt6.QtWidgets import (
    QWidget,
    QVBoxLayout,
    QHBoxLayout,
    QLabel,
    QLineEdit,
    QPushButton,
    QMessageBox,
    QFrame,
)
from PyQt6.QtCore import pyqtSignal, Qt
from PyQt6.QtGui import QFont, QPalette


class LoginWindow(QWidget):
    login_successful = pyqtSignal()

    def __init__(self, api_client):
        super().__init__()
        self.api_client = api_client
        self.is_register_mode = False
        self.init_ui()

    def init_ui(self):
        self.setWindowTitle("Chemical Equipment Parameter Visualizer")
        self.setFixedSize(400, 500)

        # Main layout
        layout = QVBoxLayout()
        layout.setSpacing(20)
        layout.setContentsMargins(40, 40, 40, 40)

        # Title
        title_label = QLabel("Chemical Equipment\nParameter Visualizer")
        title_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        title_label.setFont(QFont("Arial", 16, QFont.Weight.Bold))
        layout.addWidget(title_label)

        # Separator
        separator = QFrame()
        separator.setFrameShape(QFrame.Shape.HLine)
        separator.setFrameShadow(QFrame.Shadow.Sunken)
        layout.addWidget(separator)

        # Form container
        form_layout = QVBoxLayout()
        form_layout.setSpacing(15)

        # Username field
        self.username_label = QLabel("Username:")
        self.username_input = QLineEdit()
        self.username_input.setPlaceholderText("Enter username")
        form_layout.addWidget(self.username_label)
        form_layout.addWidget(self.username_input)

        # Email field (only for registration)
        self.email_label = QLabel("Email:")
        self.email_input = QLineEdit()
        self.email_input.setPlaceholderText("Enter email")
        form_layout.addWidget(self.email_label)
        form_layout.addWidget(self.email_input)

        # Password field
        self.password_label = QLabel("Password:")
        self.password_input = QLineEdit()
        self.password_input.setEchoMode(QLineEdit.EchoMode.Password)
        self.password_input.setPlaceholderText("Enter password")
        form_layout.addWidget(self.password_label)
        form_layout.addWidget(self.password_input)

        layout.addLayout(form_layout)

        # Buttons container
        button_layout = QVBoxLayout()
        button_layout.setSpacing(10)

        # Action button (Login/Register)
        self.action_button = QPushButton("Login")
        self.action_button.clicked.connect(self.handle_action)
        button_layout.addWidget(self.action_button)

        # Switch mode button
        self.switch_button = QPushButton("Need an account? Register")
        self.switch_button.clicked.connect(self.switch_mode)
        button_layout.addWidget(self.switch_button)

        layout.addLayout(button_layout)

        # Status label
        self.status_label = QLabel("")
        self.status_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.status_label.setStyleSheet("color: red;")
        layout.addWidget(self.status_label)

        self.setLayout(layout)
        self.set_login_mode()

    def set_login_mode(self):
        self.is_register_mode = False
        self.setWindowTitle("Login")
        self.action_button.setText("Login")
        self.switch_button.setText("Need an account? Register")
        self.email_label.hide()
        self.email_input.hide()
        self.status_label.setText("")

    def set_register_mode(self):
        self.is_register_mode = True
        self.setWindowTitle("Register")
        self.action_button.setText("Register")
        self.switch_button.setText("Already have an account? Login")
        self.email_label.show()
        self.email_input.show()
        self.status_label.setText("")

    def switch_mode(self):
        if self.is_register_mode:
            self.set_login_mode()
        else:
            self.set_register_mode()

    def handle_action(self):
        username = self.username_input.text().strip()
        password = self.password_input.text().strip()

        if not username or not password:
            self.status_label.setText("Please fill in all required fields")
            return

        if self.is_register_mode:
            email = self.email_input.text().strip()
            if not email:
                self.status_label.setText("Please enter your email")
                return
            self.register(username, email, password)
        else:
            self.login(username, password)

    def login(self, username, password):
        if self.api_client.login(username, password):
            self.status_label.setText("")
            self.status_label.setStyleSheet("color: green;")
            self.status_label.setText("Login successful!")
            self.login_successful.emit()
        else:
            self.status_label.setStyleSheet("color: red;")
            self.status_label.setText("Invalid username or password")

    def register(self, username, email, password):
        if self.api_client.register(username, email, password):
            self.status_label.setStyleSheet("color: green;")
            self.status_label.setText("Registration successful! Please login.")
            self.set_login_mode()
            self.username_input.setText(username)
        else:
            self.status_label.setStyleSheet("color: red;")
            self.status_label.setText(
                "Registration failed. Username may already exist."
            )

    def keyPressEvent(self, event):
        if event.key() == Qt.Key.Key_Return:
            self.handle_action()
        super().keyPressEvent(event)
